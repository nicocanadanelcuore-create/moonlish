<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { anima, pocoMovimento } from '../data/animazioni'
import { mettiScultura, sculturaDelMese } from '../data/diario'
import { nomeMese } from '../data/mesi'
import { immagineScultura, sculture } from '../data/sculture'
import AdesivoScultura from './AdesivoScultura.vue'

const props = defineProps({
  mese: { type: Date, required: true },
  // Dove sta la scultura nel museo: l'adesivo vola lì
  posto: { type: Function, required: true },
})
const emit = defineEmits(['chiudi', 'volo'])

const chiusura = ref(null)
const velo = ref(null)
const busta = ref(null)
const occupato = ref(false)
const errore = ref('')
const messa = computed(() => sculturaDelMese(props.mese))

const adesivi = {}
const staccato = ref(null)
const volante = ref(null)
const inVolo = ref(null)
const PIEGA = 0.74

const nonSalvata = 'Non sono riuscito a salvare. Controlla la connessione e riprova.'

// Passandoci sopra si alza l'angolo, come quando cerchi di staccarlo con l'unghia
const nome = ref('')
function solleva(s) {
  if (occupato.value) return
  nome.value = s.nome
  adesivi[s.id]?.piegaFino(0.2, 220)
}
function riattacca(s) {
  if (occupato.value) return
  nome.value = ''
  adesivi[s.id]?.piegaFino(0, 200)
}

async function scegli(id) {
  if (occupato.value) return
  occupato.value = true
  errore.value = ''
  emit('volo', true)
  try {
    await Promise.all([mettiScultura(props.mese, id), adesivi[id].piegaFino(PIEGA, 620)])
  } catch (e) {
    console.error(e)
    errore.value = nonSalvata
    emit('volo', false)
    await adesivi[id].piegaFino(0, 350)
    occupato.value = false
    return
  }
  await vola(id)
  emit('volo', false)
  emit('chiudi')
}

async function vola(id) {
  const arrivo = props.posto()
  if (pocoMovimento() || !arrivo) return
  const corpo = adesivi[id].corpo
  const { offsetWidth: larga, offsetHeight: alta } = corpo
  const r = corpo.getBoundingClientRect()
  const x = r.left + r.width / 2 - larga / 2
  const y = r.top + r.height / 2 - alta / 2
  const gira = getComputedStyle(corpo.closest('li')).getPropertyValue('--gira')

  // L'adesivo in volo è una copia, così il foglietto può sparire dietro
  inVolo.value = { id, stile: { left: `${x}px`, top: `${y}px`, '--larga-max': `${larga}px`, '--alta-max': `${alta}px` } }
  await nextTick()
  const adesivo = volante.value
  await adesivo.prepara()
  staccato.value = id
  const scatola = adesivo.corpo.parentElement

  const a = arrivo.getBoundingClientRect()
  const scala = Math.min(a.width / larga, a.height / alta)
  const dx = a.left + a.width / 2 - (x + larga / 2)
  const dy = a.bottom - (alta * scala) / 2 - (y + alta / 2)

  adesivo.piegaFino(0, 380)
  anima(busta.value, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(60px) rotate(3deg)' }], {
    duration: 420,
    delay: 160,
    easing: 'ease-in',
    fill: 'both',
  })
  anima(velo.value, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 260, fill: 'both' })
  await anima(
    scatola,
    [
      { transform: `rotate(${gira})`, easing: 'ease-out' },
      { transform: `translate(${dx * 0.12}px, ${dy * 0.12 - 70}px) rotate(-9deg) scale(1.2)`, offset: 0.34, easing: 'ease-in-out' },
      { transform: `translate(${dx * 0.8}px, ${dy * 0.8 - 80}px) rotate(7deg) scale(${(scala + 1.2) / 2})`, offset: 0.78, easing: 'ease-in' },
      { transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(${scala})` },
    ],
    { duration: 1050, fill: 'both' },
  )
}

// L'adesivo torna al suo posto sul foglietto
async function rimetti() {
  if (occupato.value) return
  const id = messa.value
  occupato.value = true
  errore.value = ''
  try {
    await nextTick()
    await adesivi[id]?.piegaFino(PIEGA, 1)
    await Promise.all([mettiScultura(props.mese, null), adesivi[id]?.piegaFino(0, 520)])
  } catch (e) {
    console.error(e)
    errore.value = nonSalvata
  }
  occupato.value = false
}

const tieni = (id) => (a) => (a ? (adesivi[id] = a) : delete adesivi[id])

function chiudi() {
  if (!occupato.value) emit('chiudi')
}
function tasto(e) {
  if (e.key === 'Escape') chiudi()
}
onMounted(() => {
  chiusura.value.focus()
  window.addEventListener('keydown', tasto)
})
onBeforeUnmount(() => window.removeEventListener('keydown', tasto))
</script>

<template>
  <Teleport to="body">
    <div class="popup" role="dialog" aria-modal="true" aria-labelledby="titolo-sculture" @click.self="chiudi">
      <div ref="velo" class="velo"></div>

      <div ref="busta" class="busta">
        <!-- Lo stesso sfondo della Home, che cambia colore piano piano -->
        <div class="fondo">
          <picture>
            <source media="(orientation: portrait)" srcset="/assets/sfondi/sfondo-home-mobile.webp" />
            <img class="sfondo" src="/assets/sfondi/sfondo-home.webp" alt="" />
          </picture>
        </div>

        <!-- La testata della confezione, con il foro per appenderla -->
        <div class="testata">
          <div class="finestra"><img class="vinile" src="/assets/sfondi/vinile.webp" alt="" /></div>
          <span class="foro"></span>
          <img class="logo" src="/assets/logo/logo.webp" alt="Possibilia" />
          <div class="titolo">
            <h2 id="titolo-sculture">Sculture da museo</h2>
            <p>Stacca un adesivo per la sala di {{ nomeMese(mese) }}</p>
          </div>
          <button ref="chiusura" class="chiudi" aria-label="Chiudi" @click="chiudi">×</button>
        </div>

        <div class="pagina">
          <ul>
            <li
              v-for="(s, i) in sculture"
              :key="s.id"
              :style="{
                '--gira': `${[-5, 4, -2, 6, -6, 3, 5, -4, 2, -3, 6, -5][i % 12]}deg`,
                '--sposta': `${[0, 9, -5, 7, -8, 4, 5, -6, 8, -3, 6, -7][i % 12]}px`,
                '--ritardo': `${0.25 + i * 0.045}s`,
              }"
            >
              <!-- Sotto resta l'impronta vuota -->
              <img class="impronta" :src="immagineScultura(s.id)" alt="" />

              <button
                v-if="s.id !== messa || (occupato && staccato !== s.id)"
                class="adesivo"
                :class="{ via: staccato === s.id, subito: occupato }"
                :aria-label="`Stacca ${s.nome}`"
                @pointerenter="(e) => e.pointerType === 'mouse' && solleva(s)"
                @pointerleave="riattacca(s)"
                @focus="solleva(s)"
                @blur="riattacca(s)"
                @click="scegli(s.id)"
              >
                <AdesivoScultura :id="s.id" :ref="tieni(s.id)" />
              </button>
              <button v-else-if="s.id === messa && !occupato" class="rimetti" @click="rimetti">
                È nel museo
                <strong>Rimettila qui</strong>
              </button>
            </li>
          </ul>
          <span class="riflesso"></span>
        </div>

        <p class="piede">
          <span v-if="errore" class="errore" role="alert">{{ errore }}</span>
          <template v-else>
            <span>{{ nome || 'Una scultura al mese' }}</span>
            <span>Illustrazioni di Nicola Palamini · Moonlish · @Moonlish.it</span>
          </template>
        </p>
      </div>

      <div v-if="inVolo" class="volo" :style="inVolo.stile">
        <AdesivoScultura :id="inVolo.id" ref="volante" :inizio="PIEGA" />
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.popup {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 14px;
}

.velo {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: rgb(40 32 45 / 58%);
  pointer-events: none;
  animation: appari 0.25s;
}

.busta {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  width: min(1000px, 100%);
  max-height: calc(100dvh - 28px);
  color: #4b4549;
  transform-origin: 50% 0;
  animation: dondola 0.9s cubic-bezier(0.3, 0.9, 0.4, 1);
}

/* Contorno disegnato a mano, sopra allo sfondo */
.busta::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 5;
  border: 4px solid #4b4549;
  border-radius: 26px 20px 28px 18px / 20px 28px 18px 26px;
  filter: url(#pastello);
  pointer-events: none;
}

.fondo {
  position: absolute;
  inset: 2px;
  z-index: -1;
  border-radius: 24px 18px 26px 16px / 18px 26px 16px 24px;
  background: var(--sfondo);
  overflow: hidden;
}

.sfondo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: hue-rotate(0deg);
  animation: cambia-colore 80s linear infinite;
}

.testata {
  position: relative;
  isolation: isolate;
  display: grid;
  flex: none;
  justify-items: center;
  padding: 38px 60px 14px;
  border-bottom: 3px dashed #4b4549;
  text-align: center;
}

/* Il vinile spunta da dietro il logo e gira come nella Home */
.finestra {
  position: absolute;
  inset: 3px 3px 0;
  z-index: -1;
  border-radius: 23px 17px 0 0;
  overflow: hidden;
}

.vinile {
  position: absolute;
  top: 18px;
  left: calc(50% - 170px);
  width: 340px;
  height: 340px;
  animation: gira 22s linear infinite;
}

.logo {
  height: 84px;
}

.foro {
  position: absolute;
  top: 13px;
  left: 50%;
  width: 74px;
  height: 15px;
  border: 2.5px solid #4b4549;
  border-radius: 10px;
  background: #fffaf2;
  translate: -50%;
}

/* Cartellino con il titolo */
.titolo {
  position: relative;
  isolation: isolate;
  margin-top: 6px;
  padding: 7px 26px 9px;
  rotate: -0.8deg;
}

.titolo::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 2.5px solid #4b4549;
  border-radius: 18px 13px 19px 12px / 13px 19px 12px 18px;
  background: #fffaf2;
  filter: url(#pastello);
}

h2 {
  color: var(--emozioni);
  font-size: 21px;
  font-weight: 800;
  line-height: 1.2;
}

.titolo p {
  font-size: 14px;
  font-weight: 500;
}

.chiudi {
  position: absolute;
  top: 16px;
  right: 18px;
  isolation: isolate;
  width: 42px;
  height: 42px;
  font-size: 27px;
  line-height: 1;
}

.chiudi::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 3px solid #4b4549;
  border-radius: 48% 52% 50% 50% / 52% 48% 52% 48%;
  background: #fffaf2;
  filter: url(#pastello);
}

.chiudi:focus-visible {
  outline: 2px solid #4b4549;
  outline-offset: 3px;
  border-radius: 50%;
}

.pagina {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  margin: 0 3px;
  overflow: hidden auto;
}

ul {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 14px 8px;
  padding: 18px 24px 20px;
  list-style: none;
}

li {
  --alta-max: 164px;

  position: relative;
  display: grid;
  place-items: center;
  height: 174px;
  rotate: var(--gira);
  translate: 0 var(--sposta);
}

li > * {
  grid-area: 1 / 1;
}

.impronta {
  max-width: 100%;
  max-height: var(--alta-max);
  opacity: 0.5;
  filter: brightness(0) invert(1);
}

.adesivo {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  animation: attacca 0.4s var(--ritardo) cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
}

.adesivo:hover,
.adesivo:focus-visible {
  z-index: 3;
}

.adesivo:focus-visible {
  outline: 3px solid #4b4549;
  border-radius: 12px;
}

.via {
  visibility: hidden;
}

.subito {
  animation: none;
}

.rimetti {
  position: relative;
  padding: 8px 10px;
  border: 2.5px dashed #4b4549;
  border-radius: 16px 12px 17px 11px;
  background: rgb(255 250 242 / 92%);
  font-size: 12.5px;
  line-height: 1.35;
  transition: transform 0.25s cubic-bezier(0.3, 1.7, 0.5, 1);
}

.rimetti strong {
  display: block;
  color: var(--personaggi);
  text-decoration: underline;
}

.rimetti:hover {
  transform: scale(1.07) rotate(3deg);
}

/* Un riflesso attraversa la plastica quando il foglietto si apre */
.riflesso {
  position: absolute;
  inset: -10% auto -10% -40%;
  z-index: 4;
  width: 26%;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 75%) 40%, rgb(255 255 255 / 20%) 60%, transparent);
  rotate: 14deg;
  opacity: 0;
  pointer-events: none;
  animation: riflesso 1.1s 0.55s ease-in-out;
}

.piede {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 20px;
  margin: 0 3px 3px;
  padding: 9px 24px 12px;
  border-radius: 0 0 24px 14px;
  background: #fffaf2;
  font-size: 12.5px;
  font-weight: 600;
}

.errore {
  color: #b02a2a;
  font-size: 14px;
}

.volo {
  position: fixed;
  z-index: 5;
  pointer-events: none;
}

@keyframes appari {
  from {
    opacity: 0;
  }
}

/* Il foglietto scende e dondola come appeso a un gancio */
@keyframes dondola {
  0% {
    opacity: 0;
    transform: translateY(-70px) rotate(-7deg);
  }

  40% {
    opacity: 1;
    transform: rotate(3.5deg);
  }

  65% {
    transform: rotate(-1.8deg);
  }

  85% {
    transform: rotate(0.7deg);
  }
}

@keyframes attacca {
  from {
    opacity: 0;
    transform: scale(1.5) rotate(12deg);
  }
}

@keyframes cambia-colore {
  to {
    filter: hue-rotate(360deg);
  }
}

@keyframes gira {
  to {
    transform: rotate(360deg);
  }
}

@keyframes riflesso {
  0% {
    left: -40%;
    opacity: 1;
  }

  100% {
    left: 120%;
    opacity: 1;
  }
}

@media (max-width: 820px) {
  ul {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 600px) {
  .testata {
    padding: 34px 12px 12px;
  }

  .logo {
    height: 62px;
  }

  .vinile {
    left: calc(50% - 130px);
    width: 260px;
    height: 260px;
  }

  .titolo {
    padding: 6px 16px 8px;
  }

  h2 {
    font-size: 18px;
  }

  .titolo p {
    font-size: 12.5px;
  }

  ul {
    grid-template-columns: repeat(3, 1fr);
    gap: 14px 6px;
    padding: 18px 10px;
  }

  li {
    --alta-max: 122px;

    height: 132px;
  }

  .rimetti {
    padding: 6px;
    font-size: 11px;
  }

  .piede {
    justify-content: center;
    padding: 9px 16px 12px;
    font-size: 11px;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .velo,
  .busta,
  .sfondo,
  .vinile,
  .adesivo,
  .riflesso {
    animation: none;
  }
}
</style>
