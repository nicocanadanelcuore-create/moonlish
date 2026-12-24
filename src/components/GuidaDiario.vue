<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SegnoMano from './SegnoMano.vue'

const emit = defineEmits(['chiudi'])
const chiusura = ref(null)

const passi = [
  {
    colore: 'emozioni',
    nome: 'Appendi',
    testo: 'Clicca sul + e carica una foto o una bozza, oppure scrivi un pensiero, un’idea, un sogno.',
  },
  {
    colore: 'personaggi',
    nome: 'Guarda',
    testo: 'Scorri la parete di lato. Clicca su un quadro o un biglietto per aprirlo in grande.',
  },
  {
    colore: 'ambienti',
    nome: 'Cambia sala',
    testo: 'Ogni mese il museo cambia colore e ricomincia da una parete vuota. Con le frecce passi da un mese all’altro.',
  },
  {
    colore: 'eventi',
    nome: 'Ritrova',
    testo: 'Clicca sul calendario: nell’archivio ci sono tutte le tue sale, mese per mese.',
  },
  {
    colore: 'personaggi',
    nome: 'Arreda',
    testo: 'Clicca sul pennello e scegli una scultura da mettere nella sala: una per ogni mese.',
  },
]

function tasto(e) {
  if (e.key === 'Escape') emit('chiudi')
}
onMounted(() => {
  chiusura.value.focus()
  window.addEventListener('keydown', tasto)
})
onBeforeUnmount(() => window.removeEventListener('keydown', tasto))
</script>

<template>
  <Teleport to="body">
    <!-- Come le regole del gioco, si chiude cliccando ovunque -->
    <div class="velo" role="dialog" aria-modal="true" aria-labelledby="titolo-guida" @click="emit('chiudi')">
      <div class="foglio">
        <button ref="chiusura" class="chiudi" aria-label="Chiudi la guida">×</button>

        <div class="contenuto">
          <h2 id="titolo-guida">
            <span>Il museo delle tue idee<SegnoMano tipo="doppia" :ritardo="0.3" /></span>
          </h2>
          <p class="scopo">
            Le idee arrivano quando vogliono e scappano in fretta. Qui le appendi appena nascono:
            <mark>non devono essere belle né finite</mark>, basta non perderle. Giorno dopo giorno
            il museo si riempie e diventa il ritratto della tua creatività.
          </p>

          <ol>
            <li
              v-for="(p, i) in passi"
              :key="p.nome"
              :style="{ '--tinta': `var(--${p.colore})`, '--ritardo': `${0.12 + i * 0.09}s` }"
            >
              <span class="numero">
                {{ i + 1 }}<SegnoMano tipo="cerchio" :ritardo="0.5 + i * 0.2" />
              </span>
              <div>
                <strong>{{ p.nome }}</strong>
                {{ p.testo }}
              </div>
            </li>
          </ol>

          <p class="finale">
            Hai giocato con le carte? Appendi qui quello che hai creato!
            <strong>Il museo è personale: è solo tuo.</strong>
          </p>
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
  width: min(780px, 100%);
  color: #4b4549;
  animation: sali 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.2);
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
  padding: 30px 40px 32px;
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

.chiudi:focus-visible {
  outline: 2px solid #4b4549;
  border-radius: 50%;
}

h2 {
  font-size: 25px;
  text-align: center;
}

h2 span {
  position: relative;
  display: inline-block;
  color: var(--emozioni);
}

.scopo {
  max-width: 620px;
  margin: 22px auto 26px;
  font-size: 15.5px;
  text-align: center;
  text-wrap: pretty;
}

mark {
  padding: 0.08em 0.3em;
  border-radius: 0.7em 0.3em 0.9em 0.2em / 0.4em 0.9em 0.3em 0.8em;
  background: #fdeec2;
  color: inherit;
  box-decoration-break: clone;
}

ol {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px 30px;
  list-style: none;
}

li {
  display: flex;
  gap: 16px;
  font-size: 14.5px;
  line-height: 1.45;
  animation: sali 0.45s var(--ritardo) cubic-bezier(0.2, 0.9, 0.3, 1.2) backwards;
}

li strong {
  display: block;
  color: var(--tinta);
  font-size: 17px;
}

.numero {
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 34px;
  margin: 2px 4px 0;
  color: var(--tinta);
  font-size: 20px;
  font-weight: 800;
}

.finale {
  margin-top: 26px;
  font-size: 15px;
  text-align: center;
}

.finale strong {
  display: block;
  color: var(--eventi);
}

@keyframes appari {
  from {
    opacity: 0;
  }
}

@keyframes sali {
  from {
    opacity: 0;
    transform: translateY(34px);
  }
}

@media (max-width: 680px) {
  .contenuto {
    padding: 26px 22px;
  }

  h2 {
    margin: 0 28px;
    font-size: 21px;
  }

  ol {
    grid-template-columns: 1fr;
    gap: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .velo,
  .foglio,
  li {
    animation: none;
  }
}
</style>
