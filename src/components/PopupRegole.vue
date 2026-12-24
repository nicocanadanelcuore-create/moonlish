<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { immagineRetro, mazzi as datiMazzi } from '../data/carte'
import ContorniAnimati from './ContorniAnimati.vue'
import SegnoMano from './SegnoMano.vue'

const emit = defineEmits(['chiudi'])
const chiusura = ref(null)
const logo = ref(null)

const TESTI = {
  personaggi: 'Dai vita a chi popola la tua storia.',
  emozioni: "Lascia che l'emozione guidi la tua idea.",
  ambienti: 'Immagina dove prende forma la tua storia.',
  eventi: "Affronta l'imprevisto e trasforma la storia.",
}
const mazzi = datiMazzi.map((m) => ({
  colore: m.id,
  nome: m.titolo,
  testo: TESTI[m.id],
  retro: immagineRetro(m),
}))

const passi = [
  { colore: 'personaggi', nome: 'Prepara', testo: 'Mescola ogni mazzo a parte.' },
  { colore: 'emozioni', nome: 'Pesca', testo: 'Pesca una carta da ogni mazzo.' },
  { colore: 'ambienti', nome: 'Combina', testo: "Unisci le carte e segui l'Evento." },
  { colore: 'eventi', nome: 'Crea', testo: 'Dai forma alla tua idea.' },
]

const modi = [
  { colore: 'personaggi', nome: 'Solo', testo: 'Dai vita alla tua idea in autonomia.' },
  { colore: 'emozioni', nome: 'Insieme', testo: 'Create una storia a turno.' },
  { colore: 'ambienti', nome: 'Sfida', testo: "Stesse carte, tempo limite. La giuria premia l'originalità." },
  { colore: 'eventi', nome: 'Gioco libero', testo: 'Pesca più carte, inventa le regole.' },
]

const tinta = (colore) => ({
  '--tinta': `var(--${colore})`,
  '--pastello': `var(--${colore}-chiaro)`,
})

function tasto(evento) {
  if (evento.key === 'Escape') emit('chiudi')
}

onMounted(() => {
  chiusura.value.focus()
  window.addEventListener('keydown', tasto)
})

onBeforeUnmount(() => window.removeEventListener('keydown', tasto))
</script>

<template>
  <Teleport to="body">
    <!-- Si chiude cliccando in qualsiasi punto -->
    <div class="regole" role="dialog" aria-modal="true" aria-labelledby="titolo-regole" @click="emit('chiudi')">
      <!-- Sfondo della Home con i contorni -->
      <picture>
        <source media="(orientation: portrait)" srcset="/assets/sfondi/sfondo-home-mobile.webp" />
        <img class="sfondo" src="/assets/sfondi/sfondo-home.webp" alt="" />
      </picture>
      <ContorniAnimati :liberi="[logo]" />

      <button ref="chiusura" class="chiudi" aria-label="Chiudi le regole">×</button>

      <div class="scorri">
        <div class="contenuto">
          <img ref="logo" class="logo" src="/assets/logo/logo.webp" alt="Possibilia" />

          <header class="foglio">
            <h2 id="titolo-regole">
              Allena la tua
              <span class="segnata">creatività<SegnoMano tipo="doppia" :ritardo="0.4" /></span>
            </h2>
            <p>
              Combina <mark style="--pastello: #fdeec2">elementi inaspettati</mark>, supera la pagina
              bianca e dai vita a nuove idee. Non esiste un'unica risposta.
            </p>
          </header>

          <div class="colonne">
            <section class="foglio">
              <h3><span class="segnata">I mazzi<SegnoMano :ritardo="0.6" /></span></h3>
              <ul>
                <li v-for="m in mazzi" :key="m.nome" :style="tinta(m.colore)">
                  <img class="retro" :src="m.retro" alt="" />
                  <div>
                    <strong><mark>{{ m.nome }}</mark></strong>
                    {{ m.testo }}
                  </div>
                </li>
              </ul>
            </section>

            <section class="foglio">
              <h3><span class="segnata">Come si gioca<SegnoMano :ritardo="0.8" /></span></h3>
              <ol>
                <li v-for="(p, i) in passi" :key="p.nome" :style="tinta(p.colore)">
                  <span class="numero">
                    {{ i + 1 }}<SegnoMano tipo="cerchio" :ritardo="0.9 + i * 0.2" />
                  </span>
                  <div>
                    <strong>{{ p.nome }}</strong>
                    {{ p.testo }}
                  </div>
                </li>
              </ol>
            </section>

            <section class="foglio">
              <h3><span class="segnata">Modi di gioco<SegnoMano :ritardo="1" /></span></h3>
              <ul>
                <li v-for="(m, i) in modi" :key="m.nome" :style="tinta(m.colore)">
                  <div>
                    <strong>
                      <span class="segnata">{{ m.nome }}<SegnoMano tipo="onda" :ritardo="1.1 + i * 0.2" /></span>
                    </strong>
                    {{ m.testo }}
                  </div>
                </li>
              </ul>
            </section>
          </div>

          <footer class="foglio">
            <p>In ogni modalità disegna, racconta storie, canta o gioca come vuoi!</p>
            <p>
              La modalità di gioco puoi anche
              <mark style="--pastello: var(--ambienti-chiaro)">inventarla tu</mark>: l'importante è
              dare vita alla creatività e <mark style="--pastello: var(--emozioni-chiaro)">divertirsi</mark>,
              da soli o con gli amici.
            </p>
            <strong class="segnata">
              Non fermarti alla prima idea!<SegnoMano tipo="doppia" :ritardo="1.8" />
            </strong>
          </footer>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.regole {
  position: fixed;
  inset: 0;
  z-index: 100;
  isolation: isolate;
  overflow: hidden;
  background: var(--sfondo);
  color: #4b4549;
  animation: appari 0.3s;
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

.scorri {
  position: absolute;
  inset: 0;
  display: grid;
  overflow-y: auto;
}

.contenuto {
  display: grid;
  justify-items: center;
  gap: 14px;
  width: min(1080px, 100%);
  margin: auto;
  padding: 14px 28px 20px;
}

.logo {
  height: clamp(64px, 9.5vh, 110px);
}

/* Fogli di carta con il contorno a mano */
.foglio {
  position: relative;
  isolation: isolate;
  padding: 16px 24px;
  animation: sali 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.15) backwards;
}

.foglio::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 3px solid #4b4549;
  border-radius: 26px 18px 28px 16px / 18px 28px 16px 26px;
  background: #fffaf2;
  box-shadow: 0 8px 14px rgb(50 40 45 / 18%);
  filter: url(#pastello);
}

header,
footer {
  max-width: 660px;
  text-align: center;
  text-wrap: balance;
}

header {
  rotate: -0.6deg;
}

h2 {
  margin-bottom: 12px;
  color: var(--emozioni);
  font-size: 25px;
  line-height: 1.25;
}

.colonne {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
  width: 100%;
}

.colonne .foglio:nth-child(1) {
  rotate: -1deg;
  animation-delay: 0.08s;
}

.colonne .foglio:nth-child(2) {
  rotate: 0.7deg;
  animation-delay: 0.16s;
}

.colonne .foglio:nth-child(3) {
  rotate: -0.5deg;
  animation-delay: 0.24s;
}

footer.foglio {
  rotate: 0.5deg;
  animation-delay: 0.32s;
}

h3 {
  margin-bottom: 16px;
  font-size: 20px;
  line-height: 1.2;
  text-align: center;
}

.segnata {
  position: relative;
  display: inline-block;
  white-space: nowrap;
}

/* Evidenziatore pastello passato a mano */
mark {
  margin: 0 -0.25em;
  padding: 0.08em 0.3em;
  border-radius: 0.7em 0.3em 0.9em 0.2em / 0.4em 0.9em 0.3em 0.8em;
  background: linear-gradient(100deg, transparent 0.5%, var(--pastello) 2.5% 96%, transparent 99.5%);
  color: inherit;
  box-decoration-break: clone;
}

ul,
ol {
  display: grid;
  gap: 11px;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 14px;
  line-height: 1.45;
}

li strong {
  display: block;
  margin-bottom: 3px;
  color: var(--tinta);
  font-size: 16px;
}

section:nth-child(3) li strong {
  margin-bottom: 7px;
}

.retro {
  flex: none;
  width: 40px;
  border-radius: var(--angoli);
  box-shadow: 0 2px 5px rgb(75 60 50 / 32%);
  rotate: -5deg;
}

li:nth-child(even) .retro {
  rotate: 4deg;
}

.numero {
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 34px;
  margin: 0 5px;
  color: var(--tinta);
  font-size: 20px;
  font-weight: 800;
}

footer {
  display: grid;
  justify-items: center;
  gap: 6px;
  font-size: 15px;
}

footer .segnata {
  margin: 4px 0 10px;
  color: var(--eventi);
  font-size: 18px;
}

.chiudi {
  position: absolute;
  top: 16px;
  right: 22px;
  z-index: 2;
  width: 46px;
  height: 46px;
  font-size: 30px;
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
  outline-offset: 4px;
  border-radius: 50%;
}

@keyframes appari {
  from {
    opacity: 0;
  }
}

@keyframes sali {
  from {
    opacity: 0;
    transform: translateY(26px);
  }
}

@keyframes cambia-colore {
  to {
    filter: hue-rotate(360deg);
  }
}

@media (max-width: 860px) {
  .contenuto {
    padding: 18px 20px 28px;
  }

  .colonne {
    grid-template-columns: minmax(0, 420px);
    justify-content: center;
  }

  .chiudi {
    top: 12px;
    right: 14px;
  }

  h2 {
    font-size: 22px;
  }

  footer .segnata {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .regole,
  .sfondo,
  .foglio {
    animation: none;
  }
}
</style>
