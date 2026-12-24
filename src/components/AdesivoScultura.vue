<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { pocoMovimento } from '../data/animazioni'
import { immagineScultura } from '../data/sculture'

// Un adesivo che si può piegare: "piega" va da 0 (attaccato) a 1 (tutto girato).
// La parte oltre la linea di piega si vede dal retro, come riflessa in uno specchio.
const props = defineProps({
  id: { type: String, required: true },
  inizio: { type: Number, default: 0 },
})

const corpo = ref(null)
const piegato = ref(false)
const disegno = ref(null)
// Se parte già piegato, si mostra solo quando è pronto
const visibile = ref(!props.inizio)
const davanti = ref({})
const dietro = ref({})

const ANGOLO = (50 * Math.PI) / 180
const dx = Math.cos(ANGOLO)
const dy = Math.sin(ANGOLO)
let piega = 0
let giro = 0

function disegna(p) {
  piega = p
  piegato.value = p > 0.001
  if (!piegato.value || !corpo.value) {
    davanti.value = {}
    return
  }
  const { offsetWidth: w, offsetHeight: h } = corpo.value
  // Distanza della linea di piega dall'angolo in alto a sinistra
  const t = (w * dx + h * dy) * (1 - p)
  const R = 4000
  const punti = (verso) =>
    [
      [t * dx - dy * R, t * dy + dx * R],
      [t * dx + dy * R, t * dy - dx * R],
      [t * dx + dy * R + verso * dx * R, t * dy - dx * R + verso * dy * R],
      [t * dx - dy * R + verso * dx * R, t * dy + dx * R + verso * dy * R],
    ]
      .map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`)
      .join(', ')

  davanti.value = { clipPath: `polygon(${punti(-1)})` }
  dietro.value = {
    clipPath: `polygon(${punti(1)})`,
    transform: `matrix(${1 - 2 * dx * dx}, ${-2 * dx * dy}, ${-2 * dx * dy}, ${1 - 2 * dy * dy}, ${2 * t * dx}, ${2 * t * dy})`,
  }
}

// Piega l'adesivo un po' alla volta fino al punto indicato
function piegaFino(arrivo, durata = 300) {
  cancelAnimationFrame(giro)
  return new Promise((fatto) => {
    if (pocoMovimento()) {
      disegna(0)
      return fatto()
    }
    const da = piega
    const inizio = performance.now()
    const passo = (ora) => {
      const k = Math.min(1, Math.max(0, (ora - inizio) / durata))
      disegna(da + (arrivo - da) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2))
      if (k < 1) giro = requestAnimationFrame(passo)
      else fatto()
    }
    giro = requestAnimationFrame(passo)
  })
}

async function prepara() {
  await disegno.value.decode().catch(() => {})
  disegna(props.inizio)
  visibile.value = true
}

onBeforeUnmount(() => cancelAnimationFrame(giro))
defineExpose({ piegaFino, prepara, corpo })
</script>

<template>
  <span ref="corpo" class="corpo" :style="{ visibility: visibile ? null : 'hidden' }">
    <img
      ref="disegno"
      class="davanti"
      :src="immagineScultura(id)"
      alt=""
      draggable="false"
      :style="davanti"
    />
    <span v-if="piegato" class="piega">
      <span class="dietro" :style="dietro">
        <img :src="immagineScultura(id)" alt="" />
        <span class="ombra" :style="{ '--forma': `url(${immagineScultura(id)})` }"></span>
      </span>
    </span>
  </span>
</template>

<style scoped>
.corpo {
  position: relative;
  display: block;
  width: fit-content;
  height: fit-content;
}

img {
  display: block;
  max-width: var(--larga-max, 100%);
  max-height: var(--alta-max, 168px);
}

/* Il bordo bianco segue la forma del disegno */
.davanti {
  filter: drop-shadow(2.5px 0 0 white) drop-shadow(-2.5px 0 0 white) drop-shadow(0 2.5px 0 white)
    drop-shadow(0 -2.5px 0 white) drop-shadow(0 1px 1.5px rgb(70 40 55 / 40%));
}

.piega {
  position: absolute;
  inset: 0;
  z-index: 2;
  filter: drop-shadow(-3px -2px 4px rgb(60 30 45 / 42%));
}

.dietro {
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
}

/* Il retro dell'adesivo: la stessa forma, tutta bianca */
.dietro img {
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  filter: brightness(0) invert(1) drop-shadow(2.5px 0 0 white) drop-shadow(-2.5px 0 0 white)
    drop-shadow(0 2.5px 0 white) drop-shadow(0 -2.5px 0 white);
}

.ombra {
  position: absolute;
  inset: 0;
  background: linear-gradient(140deg, #cfc2ca, #f7f1f3 45%, #dcd0d7);
  -webkit-mask: var(--forma) center / 100% 100%;
  mask: var(--forma) center / 100% 100%;
}
</style>
