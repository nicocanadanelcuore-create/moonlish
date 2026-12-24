<script setup>
import { ref, shallowRef, watch } from 'vue'
import CartaIngrandita from '../components/CartaIngrandita.vue'
import MazzoCarte from '../components/MazzoCarte.vue'
import PannelloGioco from '../components/PannelloGioco.vue'
import PopupRegole from '../components/PopupRegole.vue'
import TavoloCarte from '../components/TavoloCarte.vue'
import { DURATA_MESCOLA, mazzi } from '../data/carte'
import {
  carteSulTavolo,
  mescolaMazzi,
  mescolate,
  pesca,
  ricomincia,
  rimaste,
} from '../data/partita'

const zona = ref(null)
const regole = ref(false)
const ingrandita = shallowRef(null)

// Mentre i mazzi si mescolano il pulsante aspetta
const occupato = ref(false)
let attesa = null
watch(mescolate, () => {
  occupato.value = true
  clearTimeout(attesa)
  attesa = setTimeout(() => (occupato.value = false), DURATA_MESCOLA * mazzi.length)
})

function mescola() {
  if (!occupato.value) mescolaMazzi()
}

function apri(carta, origine) {
  ingrandita.value = { carta, origine }
}

function chiudi() {
  const { origine } = ingrandita.value
  ingrandita.value = null
  // Il cursore della tastiera torna sulla carta
  requestAnimationFrame(() => origine.focus({ preventScroll: true }))
}
</script>

<template>
  <main class="gioco">
    <h1 class="nascosto">Gioco</h1>

    <PannelloGioco titolo="Mazzi" colore="blu">
      <template #icona>
        <svg viewBox="0 0 60 46" fill="none" stroke="#2b272a" stroke-width="3" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 12 20 6 30 36 14 42Z" fill="#ffd98a" />
          <path d="M40 6 56 12 46 42 30 36Z" fill="#ff9d5c" />
          <path d="M21 4H39V37H21Z" fill="#ffb3c9" />
        </svg>
      </template>

      <div class="mazzi">
        <MazzoCarte
          v-for="(mazzo, i) in mazzi"
          :key="mazzo.id"
          :mazzo="mazzo"
          :rimaste="rimaste(mazzo.id)"
          :mescolate="mescolate"
          :turno="i"
          @pesca="pesca(mazzo.id)"
        />
        <button class="pulsante verde mescola" :class="{ spento: occupato }" @click="mescola">
          Mescola
        </button>
      </div>
    </PannelloGioco>

    <PannelloGioco titolo="Tavolo da gioco" colore="rosa" quadretti>
      <template #icona>
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path
            d="M24 3C26 17 31 22 45 24 31 26 26 31 24 45 22 31 17 26 3 24 17 22 22 17 24 3Z"
            fill="#ffe08a"
            stroke="#2b272a"
            stroke-width="3"
            stroke-linejoin="round"
          />
        </svg>
      </template>
      <template #comando>
        <button class="pulsante tondo aiuto" aria-label="Regole del gioco" @click="regole = true">
          ?
        </button>
      </template>

      <!-- Scarabocchi negli angoli -->
      <svg class="scarabocchio alto" viewBox="0 0 260 120" aria-hidden="true">
        <path d="M4 74C44 26 92 4 132 8 150 14 78 58 30 104 88 60 160 18 252 12" />
      </svg>
      <svg class="scarabocchio basso" viewBox="0 0 260 120" aria-hidden="true">
        <path d="M4 108C60 58 150 14 216 10 252 12 170 62 98 92 74 112 170 104 256 98" />
      </svg>

      <div ref="zona" class="destra">
        <TavoloCarte :carte="carteSulTavolo" :aperta="ingrandita?.carta.id" @apri="apri" />
        <button
          class="pulsante arancio"
          :class="{ spento: !carteSulTavolo.length }"
          :disabled="!carteSulTavolo.length"
          @click="ricomincia"
        >
          Ricomincia
        </button>
      </div>
    </PannelloGioco>

    <CartaIngrandita
      v-if="ingrandita"
      :carta="ingrandita.carta"
      :origine="ingrandita.origine"
      :zona="zona"
      @chiudi="chiudi"
    />
    <PopupRegole v-if="regole" @chiudi="regole = false" />
  </main>
</template>

<style scoped>
.gioco {
  --altezza: max(calc(100dvh - var(--altezza-menu)), 540px);
  --testata: clamp(42px, calc(var(--altezza) * 0.076), 64px);
  /* Larghezza dei mazzi: dipende dalla finestra, così ci stanno sempre */
  --carta: min(10.8vw, calc((var(--altezza) * 0.924 - 262px) / 2.82));
  /* Le carte pescate sono più grandi dei mazzi */
  --carta-tavolo: min(15.5vw, calc((var(--altezza) * 0.924 - 180px) * 0.45));

  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: 31fr 69fr;
  gap: clamp(20px, 2.2vw, 40px);
  height: var(--altezza);
  padding: 24px clamp(20px, 3.8vw, 76px) 38px clamp(18px, 3.5vw, 70px);
  overflow: clip;
}

/* Sfondo che cambia colore: un giro completo in 80 secondi, come nella Home */
.gioco::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  /* Finché l'illustrazione non c'è si vede il turchese */
  background: #14b3bd url('/assets/sfondi/sfondo-gioco.webp') center / cover;
  filter: hue-rotate(0deg);
  animation: cambia-colore 80s linear infinite;
}

@keyframes cambia-colore {
  to {
    filter: hue-rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .gioco::before {
    animation: none;
  }
}

.mazzi {
  display: grid;
  grid-template-columns: auto auto;
  align-content: center;
  justify-content: space-evenly;
  gap: 8px;
  height: 100%;
}

.mescola {
  grid-column: 1 / -1;
  justify-self: center;
  margin-top: 2px;
}

.destra {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: 14px;
  height: 100%;
  padding: 20px 30px 24px;
}

.destra > :first-child {
  width: 100%;
}

/* Mescola e Ricomincia, un po' più piccoli di quelli della Home */
.gioco .pulsante:not(.tondo) {
  min-width: 190px;
  padding: 12px 48px;
  font-size: 15px;
}

.gioco .pulsante:not(.tondo)::before {
  background-position: left 16px center, right 16px center, 0 0, 0 0, 0 0, 0 0;
  background-size: 17px, 17px, auto, auto, auto, auto;
}

.gioco .aiuto {
  width: calc(var(--testata) * 0.74);
  height: calc(var(--testata) * 0.74);
  font-size: calc(var(--testata) * 0.4);
}

.spento {
  opacity: 0.45;
  pointer-events: none;
}

.scarabocchio {
  position: absolute;
  width: clamp(110px, 21%, 250px);
  overflow: visible;
  fill: none;
  stroke-width: 9;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter: url(#matita);
  pointer-events: none;
}

.alto {
  top: 12px;
  left: 12px;
  stroke: #3fb4e6;
  opacity: 0.75;
}

.basso {
  right: 14px;
  bottom: 20px;
  stroke: #8f9df0;
  opacity: 0.75;
}

.nascosto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* Tablet e telefono in verticale: mazzi in fila sopra, tavolo sotto */
@media (orientation: portrait) {
  .gioco {
    --testata: clamp(36px, calc(var(--altezza) * 0.05), 56px);
    --carta: min(19vw, calc(var(--altezza) * 0.15));
    --carta-tavolo: min(39vw, calc(var(--altezza) * 0.29));

    grid-template-rows: auto minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(20px, 2.6vh, 34px);
    padding: clamp(14px, 2.4vw, 30px) clamp(14px, 4vw, 44px) 26px clamp(10px, 3.6vw, 40px);
  }

  .gioco::before {
    background-image: url('/assets/sfondi/sfondo-gioco-mobile.webp');
  }

  .mazzi {
    grid-template-columns: repeat(4, auto);
    padding: 8px 6px 18px 4px;
  }

  .destra {
    padding: 14px 14px 22px;
  }
}

/* Telefono: pulsanti più piccoli */
@media (max-width: 600px) {
  .basso {
    display: none;
  }

  .gioco .pulsante:not(.tondo) {
    min-width: 170px;
    padding: 9px 46px;
    font-size: 13px;
  }
}
</style>
