<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { aggiungiIdea, preparaFoto } from '../data/diario'
import { nomeMese, tintaMese } from '../data/mesi'
import { scritture, stileCasuale } from '../data/stile'
import { cornicePer, cornici, fogli, immagine, supporto } from '../data/supporti'
import IdeaParete from './IdeaParete.vue'
import SegnoMano from './SegnoMano.vue'

const emit = defineEmits(['chiudi', 'aggiunta'])

const tipo = ref(null) // 'foto' oppure 'testo'
const titolo = ref('')
const testo = ref('')
const foto = ref(null)
const fuoco = ref({ x: 50, y: 50 })
const scelto = ref(fogli[Math.floor(Math.random() * fogli.length)].id)
const stile = ref({})
const errore = ref('')
const occupato = ref(false)
const sopra = ref(false)
const inizio = ref(null)
const campo = ref(null)

const supporti = computed(() => (tipo.value === 'foto' ? cornici : fogli))
const pronta = computed(() => (tipo.value === 'foto' ? !!foto.value : !!testo.value.trim()))
const iniziata = computed(() => !!(foto.value || testo.value.trim() || titolo.value.trim()))
const anteprima = computed(() => ({
  supporto: scelto.value,
  titolo: titolo.value.trim(),
  testo: testo.value || 'Il tuo pensiero apparirà qui…',
  immagine: foto.value?.url,
  fuoco: fuoco.value,
  stile: stile.value,
  data: oggi,
}))

const oggi = new Date()

// Scrittura, francobollo, scotch e inclinazione nuovi a ogni clic
function sorprendi(scrittura) {
  stile.value = stileCasuale(scelto.value, scrittura, francobollo.value)
}

// La scelta del francobollo vale anche cambiando foglio
const francobollo = ref(true)
const postoBollo = computed(() => !!supporto(scelto.value).bollo)
function cambiaBollo() {
  const nuovo = stileCasuale(scelto.value, stile.value.scrittura, francobollo.value).francobollo
  stile.value = { ...stile.value, francobollo: nuovo }
}
function cambiaSupporto(id) {
  scelto.value = id
  sorprendi(stile.value.scrittura)
}

// Uno a caso, ma sempre diverso da quello di adesso
function altro(elenco, adesso) {
  const altri = elenco.filter((e) => e !== adesso)
  return altri[Math.floor(Math.random() * altri.length)]
}

// "Sorprendimi!": foglio e scrittura nuovi, oppure una cornice nuova
function tuttoNuovo() {
  scelto.value = altro(supporti.value.map((s) => s.id), scelto.value)
  sorprendi(altro(Object.keys(scritture), stile.value.scrittura))
  aMano.value = true
}

// Se la cornice l'ha scelta la persona, caricando la foto non cambia
const aMano = ref(false)
function scegliSupporto(id) {
  aMano.value = true
  cambiaSupporto(id)
}

async function scegli(quale) {
  tipo.value = quale
  tuttoNuovo()
  aMano.value = false
  if (quale === 'testo') {
    await nextTick()
    campo.value?.focus()
  }
}

function indietro() {
  tipo.value = null
  errore.value = ''
  foto.value = null
}

async function carica(file) {
  sopra.value = false
  if (!file) return
  errore.value = ''
  occupato.value = true
  try {
    foto.value = await preparaFoto(file)
    fuoco.value = { x: 50, y: 50 }
    if (!aMano.value) cambiaSupporto(cornicePer(foto.value.larga, foto.value.alta))
  } catch {
    errore.value = 'Non riesco ad aprire questo file. Prova con una foto JPG o PNG.'
  }
  occupato.value = false
}

// Trascinando sull'anteprima si sceglie quale parte della foto si vede
let presa = null
function premi(e) {
  if (!foto.value) return
  e.currentTarget.setPointerCapture(e.pointerId)
  const b = supporto(scelto.value).buco
  const r = e.currentTarget.getBoundingClientRect()
  const larga = (r.width * b[2]) / 100
  const alta = (r.height * b[3]) / 100
  const scala = Math.max(larga / foto.value.larga, alta / foto.value.alta)
  presa = {
    x: e.clientX,
    y: e.clientY,
    da: { ...fuoco.value },
    // Quanti pixel di foto restano nascosti in ogni direzione
    fuoriX: foto.value.larga * scala - larga,
    fuoriY: foto.value.alta * scala - alta,
  }
}
function muovi(e) {
  if (!presa) return
  const limita = (n) => Math.max(0, Math.min(100, n))
  fuoco.value = {
    x: presa.fuoriX > 1 ? limita(presa.da.x - ((e.clientX - presa.x) / presa.fuoriX) * 100) : 50,
    y: presa.fuoriY > 1 ? limita(presa.da.y - ((e.clientY - presa.y) / presa.fuoriY) * 100) : 50,
  }
}

async function salva() {
  if (!pronta.value || occupato.value) return
  occupato.value = true
  errore.value = ''
  try {
    const base = { supporto: scelto.value, titolo: titolo.value.trim(), stile: stile.value }
    const nuova = await aggiungiIdea(
      tipo.value === 'foto'
        ? { ...base, immagine: foto.value.url, blob: foto.value.blob, fuoco: fuoco.value }
        : { ...base, testo: testo.value.trim() },
    )
    emit('aggiunta', nuova)
  } catch (e) {
    console.error(e)
    errore.value = 'Non sono riuscito a salvare. Controlla la connessione e riprova.'
  }
  occupato.value = false
}

function chiudi() {
  if (iniziata.value && !window.confirm('Vuoi chiudere senza appendere la tua idea?')) return
  emit('chiudi')
}

function tasto(e) {
  if (e.key === 'Escape') chiudi()
}

onMounted(() => {
  inizio.value?.focus()
  window.addEventListener('keydown', tasto)
})
onBeforeUnmount(() => window.removeEventListener('keydown', tasto))
</script>

<template>
  <Teleport to="body">
    <div class="velo" role="dialog" aria-modal="true" aria-labelledby="titolo-nuova" @click.self="chiudi">
      <div class="foglio" :class="{ largo: tipo }">
        <button class="chiudi" aria-label="Chiudi" @click="chiudi">×</button>

        <div class="contenuto">
          <h2 id="titolo-nuova">
            <span class="segnata">
              {{ !tipo ? 'Cosa vuoi appendere?' : tipo === 'foto' ? 'La tua immagine' : 'Il tuo pensiero' }}
              <SegnoMano :key="tipo" tipo="doppia" :ritardo="0.25" />
            </span>
          </h2>

          <!-- Prima scelta -->
          <div v-if="!tipo" class="scelte">
            <button ref="inizio" class="scelta azzurra" @click="scegli('foto')">
              <img src="/assets/cornici/cornice7.webp" alt="" />
              <strong>Carica una foto o una bozza</strong>
              <span>Un disegno, uno schizzo, uno scatto</span>
            </button>
            <button class="scelta rosa" @click="scegli('testo')">
              <img src="/assets/cornici/foglio3.webp" alt="" />
              <strong>Scrivi il tuo pensiero</strong>
              <span>La tua idea, il tuo sogno del giorno</span>
            </button>
          </div>

          <form v-else class="lavoro" @submit.prevent="salva">
            <!-- Anteprima -->
            <div class="anteprima" :aria-label="`Anteprima sulla parete di ${nomeMese(oggi)}`">
              <span class="muro" :style="{ filter: tintaMese(oggi) }"></span>
              <label
                v-if="tipo === 'foto' && !foto"
                class="carica"
                :class="{ sopra }"
                @dragover.prevent="sopra = true"
                @dragleave="sopra = false"
                @drop.prevent="carica($event.dataTransfer.files[0])"
              >
                <input type="file" accept="image/*" @change="carica($event.target.files[0])" />
                <!-- La cornice scelta, ancora vuota -->
                <span class="prova" :style="{ '--rapporto': supporto(scelto).larga / supporto(scelto).alta }">
                  <IdeaParete :key="scelto" :idea="anteprima" :style="{ rotate: `${stile.gira}deg` }" />
                  <b>+</b>
                </span>
                <span class="invito">
                  <strong>{{ occupato ? 'Un attimo…' : "Scegli un'immagine" }}</strong>
                  oppure trascinala qui
                </span>
              </label>

              <template v-else>
                <div
                  class="prova"
                  :class="{ mobile: foto }"
                  :style="{ '--rapporto': supporto(scelto).larga / supporto(scelto).alta }"
                  @pointerdown="premi"
                  @pointermove="muovi"
                  @pointerup="presa = null"
                  @pointercancel="presa = null"
                >
                  <IdeaParete :key="scelto" :idea="anteprima" :style="{ rotate: `${stile.gira}deg` }" />
                </div>
                <small v-if="foto">Trascina la foto per spostarla nella cornice</small>
              </template>
            </div>

            <!-- Campi -->
            <div class="campi">
              <label>
                <span>Titolo <em>facoltativo</em></span>
                <input v-model="titolo" type="text" maxlength="50" />
              </label>

              <label v-if="tipo === 'testo'">
                La tua idea, il tuo sogno del giorno
                <textarea ref="campo" v-model="testo" rows="3" maxlength="3000"></textarea>
              </label>

              <label v-if="foto" class="cambia">
                <input type="file" accept="image/*" @change="carica($event.target.files[0])" />
                Cambia immagine
              </label>

              <fieldset>
                <legend>{{ tipo === 'foto' ? 'Scegli la cornice' : 'Scegli il foglio' }}</legend>
                <div class="supporti">
                  <button
                    v-for="s in supporti"
                    :key="s.id"
                    type="button"
                    :class="{ attivo: scelto === s.id }"
                    :aria-pressed="scelto === s.id"
                    :aria-label="s.nome"
                    @click="scegliSupporto(s.id)"
                  >
                    <img :src="immagine(s.id)" alt="" />
                  </button>
                  <button v-if="tipo === 'foto'" type="button" class="sorpresa" @click="tuttoNuovo">Sorprendimi!</button>
                </div>
              </fieldset>

              <fieldset v-if="tipo === 'testo'">
                <legend>Scegli la scrittura</legend>
                <div class="supporti">
                  <button
                    v-for="(f, nome) in scritture"
                    :key="nome"
                    type="button"
                    class="lettera"
                    :class="{ attivo: stile.scrittura === nome }"
                    :aria-pressed="stile.scrittura === nome"
                    :aria-label="nome"
                    :style="{ fontFamily: f.famiglia, fontSize: `${26 * f.misura}px` }"
                    @click="stile = { ...stile, scrittura: nome }"
                  >
                    Aa
                  </button>
                  <button type="button" class="sorpresa" @click="tuttoNuovo">Sorprendimi!</button>
                  <label class="spunta" :class="{ spenta: !postoBollo }">
                    <input v-model="francobollo" type="checkbox" :disabled="!postoBollo" @change="cambiaBollo" />
                    Francobollo
                  </label>
                </div>
              </fieldset>

              <p v-if="errore" class="errore" role="alert">{{ errore }}</p>

              <div class="fine">
                <button type="button" class="indietro" @click="indietro">‹ Indietro</button>
                <button class="pulsante rosa" :class="{ spento: !pronta || occupato }" :disabled="!pronta || occupato">
                  {{ occupato ? 'Un attimo…' : 'Appendi' }}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.velo {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 14px;
  background: rgb(40 32 45 / 58%);
  animation: appari 0.25s;
}

.foglio {
  position: relative;
  isolation: isolate;
  width: min(720px, 100%);
  color: #4b4549;
  animation: sali 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}

.largo {
  width: min(960px, 100%);
}

.foglio::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 3px solid #4b4549;
  border-radius: 28px 20px 30px 18px / 20px 30px 18px 28px;
  background: #fffaf2;
  filter: url(#pastello);
}

.contenuto {
  max-height: calc(100dvh - 28px);
  padding: 26px 34px 30px;
  overflow-y: auto;
}

.chiudi {
  position: absolute;
  top: 10px;
  right: 14px;
  z-index: 1;
  width: 44px;
  height: 44px;
  font-size: 30px;
  line-height: 1;
}

h2 {
  margin-bottom: 28px;
  font-size: 24px;
  text-align: center;
}

.segnata {
  position: relative;
  display: inline-block;
  color: var(--emozioni);
}

/* Le due scelte iniziali */
.scelte {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
}

.scelta {
  position: relative;
  isolation: isolate;
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 24px 18px 22px;
  line-height: 1.3;
  transition: transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
}

.scelta::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 3px solid #4b4549;
  border-radius: 24px 17px 26px 15px / 17px 26px 15px 24px;
  background: var(--tinta);
  filter: url(#pastello);
}

.azzurra {
  --tinta: #dce8f8;
}

.scelta.rosa {
  --tinta: #fdeec2;
}

.scelta img {
  height: 150px;
  margin-bottom: 10px;
  filter: drop-shadow(2px 6px 5px rgb(75 60 50 / 32%));
  transform-origin: 50% 0;
  transition: rotate 0.35s cubic-bezier(0.3, 2, 0.5, 1);
}

.scelta strong {
  font-size: 18px;
}

.scelta span {
  color: var(--testo-chiaro);
  font-size: 14px;
}

.scelta:hover {
  transform: translateY(-5px) rotate(-0.8deg);
}

.scelta:hover img {
  rotate: 5deg;
}

/* Preparazione dell'idea */
.lavoro {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 30px;
}

.anteprima {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 10px;
  min-height: 360px;
  padding: 24px;
  overflow: hidden;
  border-radius: 18px;
  isolation: isolate;
  position: relative;
}

.muro {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: url('/assets/sfondi/sfondo-diario.webp') 30% top / auto 175%;
}

.prova {
  width: min(100%, calc(330px * var(--rapporto)));
  animation: arriva 0.5s cubic-bezier(0.3, 1.4, 0.5, 1);
}

.mobile {
  cursor: move;
  touch-action: none;
}

small {
  padding: 3px 12px;
  border-radius: 12px;
  background: rgb(255 250 242 / 90%);
  font-size: 12.5px;
}

input[type='file'] {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.carica {
  display: grid;
  justify-items: center;
  gap: 14px;
  width: 100%;
  cursor: pointer;
}

.carica .prova {
  position: relative;
  display: block;
  transition: scale 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
}

.carica:hover .prova,
.sopra .prova {
  scale: 1.03;
}

.carica b {
  position: absolute;
  top: 50%;
  left: 50%;
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  translate: -50% -50%;
  border-radius: 50%;
  background: #dce8f8;
  color: var(--personaggi);
  font-size: 42px;
  font-weight: 500;
  line-height: 1;
}

.invito {
  padding: 7px 18px;
  border-radius: 16px;
  background: rgb(255 250 242 / 94%);
  font-size: 14px;
  font-weight: 400;
  line-height: 1.35;
  text-align: center;
}

.invito strong {
  display: block;
  font-size: 16px;
}

.carica:focus-within .invito {
  outline: 3px solid #4b4549;
}

.campi {
  display: grid;
  align-content: center;
  gap: 13px;
}

.campi label {
  display: grid;
  gap: 5px;
  font-size: 14px;
  font-weight: 700;
}

em {
  display: inline;
  color: var(--testo-chiaro);
  font-size: 12.5px;
  font-style: normal;
  font-weight: 400;
}

input[type='text'],
textarea {
  width: 100%;
  padding: 9px 13px;
  border: 2.5px solid #4b4549;
  border-radius: 14px 10px 15px 9px / 10px 15px 9px 14px;
  background: white;
  color: inherit;
  font: 400 20px/1.35 'Patrick Hand', var(--font);
  resize: vertical;
}

input[type='text']:focus,
textarea:focus {
  outline: 3px solid #f2b8cf;
}

.campi .cambia {
  justify-self: start;
  color: var(--personaggi);
  text-decoration: underline;
  cursor: pointer;
}

fieldset {
  border: none;
}

legend {
  margin-bottom: 7px;
  font-size: 14px;
  font-weight: 700;
}

.supporti {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.supporti button {
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  padding: 5px;
  border: 2.5px solid transparent;
  border-radius: 14px;
  background: var(--pannello);
  transition: transform 0.2s;
}

.supporti button:hover {
  transform: rotate(-3deg) scale(1.05);
}

.supporti .attivo {
  border-color: #4b4549;
  background: #fae1ea;
}

.supporti button {
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
}

.supporti img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.supporti .lettera {
  width: 54px;
  height: 50px;
  padding: 0;
  line-height: 1;
}

.supporti .sorpresa {
  width: auto;
  height: 50px;
  padding: 0 16px;
  background: #fdeec2;
  font-size: 14px;
  font-weight: 700;
}

.campi .spunta {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 50px;
  padding: 0 4px;
  cursor: pointer;
}

.spunta input {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 2.5px solid #4b4549;
  border-radius: 7px 5px 8px 5px;
  background: white;
  appearance: none;
  cursor: inherit;
}

.spunta input:checked {
  background: #fae1ea;
}

.spunta input:checked::before {
  content: '';
  width: 7px;
  height: 13px;
  margin-top: -4px;
  border: solid var(--emozioni);
  border-width: 0 3px 3px 0;
  rotate: 42deg;
}

.spunta input:focus-visible {
  outline: 3px solid #f2b8cf;
}

/* Su alcuni fogli il disegno non lascia posto al francobollo */
.spenta {
  opacity: 0.55;
  cursor: default !important;
}

.spenta input:checked {
  background: white;
}

.spenta input:checked::before {
  display: none;
}

.errore {
  color: #b02a2a;
  font-size: 14px;
  font-weight: 600;
}

.fine {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
}

.fine .pulsante {
  min-width: 190px;
  padding: 13px 44px;
  font-size: 16px;
}

.fine .pulsante::before {
  background-position: left 15px center, right 15px center, 0 0, 0 0, 0 0, 0 0;
  background-size: 16px, 16px, auto, auto, auto, auto;
}

.indietro {
  padding: 8px 4px;
  font-size: 15px;
  font-weight: 600;
}

.spento {
  opacity: 0.45;
  pointer-events: none;
}

button:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: 3px;
  border-radius: 14px;
}

@keyframes appari {
  from {
    opacity: 0;
  }
}

@keyframes sali {
  from {
    opacity: 0;
    transform: translateY(40px) rotate(-1.5deg);
  }
}

@keyframes arriva {
  from {
    opacity: 0;
    transform: translateY(-20px) rotate(-4deg);
  }
}

@media (max-width: 720px) {
  .contenuto {
    padding: 22px 20px 24px;
  }

  h2 {
    margin: 0 30px 22px;
    font-size: 21px;
  }

  .scelte {
    gap: 14px;
    grid-template-columns: 1fr;
  }

  .scelta {
    grid-template-columns: 84px 1fr;
    justify-items: start;
    gap: 2px 14px;
    padding: 16px 18px;
    text-align: left;
  }

  .scelta img {
    grid-row: 1 / 3;
    justify-self: center;
    height: 92px;
    margin: 0;
  }

  .scelta strong {
    align-self: end;
    font-size: 16px;
  }

  .lavoro {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }

  .anteprima {
    min-height: 220px;
    padding: 16px;
  }

  .prova {
    width: min(100%, calc(230px * var(--rapporto)));
  }

  .fine .pulsante {
    min-width: 160px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .velo,
  .foglio,
  .prova {
    animation: none;
  }
}
</style>
