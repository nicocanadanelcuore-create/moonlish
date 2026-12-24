<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { anima, pocoMovimento } from '../data/animazioni'
import { DURATA_MESCOLA, immagineRetro } from '../data/carte'

const props = defineProps({
  mazzo: { type: Object, required: true },
  rimaste: { type: Number, required: true },
  mescolate: { type: Number, default: 0 },
  // Posizione nella fila: i mazzi si mescolano uno alla volta
  turno: { type: Number, default: 0 },
})

defineEmits(['pesca'])

const pila = ref(null)
const mescolando = ref(false)

const conteggio = computed(() => {
  if (props.rimaste === 0) return 'Mazzo finito'
  return props.rimaste === 1 ? '1 carta' : `${props.rimaste} carte`
})

const strati = computed(() => Math.ceil((props.rimaste - 1) / 3))

// Lo spessore del mazzo: un bordo ogni 3 carte, nel colore del retro
const spessore = computed(() => {
  const { bordo } = props.mazzo
  const scuro = `color-mix(in srgb, ${bordo} 72%, #2a2030)`
  const bordi = []
  for (let i = 1; i <= strati.value; i++) {
    bordi.push(`${i}px ${i * 1.6}px 0 ${i % 2 ? scuro : bordo}`)
  }
  bordi.push(`${strati.value + 2}px ${strati.value * 1.6 + 5}px 10px rgb(75 60 50 / 30%)`)
  return bordi.join(', ')
})

// Carte che si vedono mentre si mescola
const finte = computed(() => Math.min(14, props.rimaste))

const caso = (n) => (Math.random() - 0.5) * 2 * n

// Come dal vivo: il mazzo si taglia in due metà, le carte cadono
// una alla volta da destra e da sinistra, poi il mazzo si pareggia
function passiCarta(k, n) {
  const lato = k % 2 ? 1 : -1
  const fondo = (n - 1 - k) / (n - 1)
  const riposo = `translate(${fondo * strati.value}px, ${fondo * strati.value * 1.6}px)`
  const aperta = `translate(calc(${lato * 37}% + ${fondo * 5}px), ${fondo * 8 - 4}px) rotate(${lato * 7}deg) scale(0.86)`
  const cade = 0.26 + (k / (n - 1)) * 0.42
  const storta = caso(5)
  const x = caso(4)

  return [
    { offset: 0, transform: riposo, easing: 'ease-in-out' },
    { offset: 0.2, transform: aperta },
    { offset: cade, transform: aperta, easing: 'ease-out' },
    {
      offset: cade + 0.055,
      transform: `translate(${lato * 17}%, -9%) rotate(${lato * 2}deg) scale(0.92)`,
      easing: 'ease-in',
    },
    {
      offset: cade + 0.12,
      transform: `translate(${x}%, ${fondo * 8 - 2}px) rotate(${storta}deg) scale(0.92)`,
    },
    {
      offset: 0.86,
      transform: `translate(${x}%, ${fondo * 8 - 2}px) rotate(${storta}deg) scale(0.92)`,
      easing: 'ease-in-out',
    },
    { offset: 1, transform: riposo },
  ]
}

async function animaMescola() {
  if (pocoMovimento()) return
  if (props.turno) await new Promise((r) => setTimeout(r, props.turno * DURATA_MESCOLA))
  if (props.rimaste < 2 || mescolando.value) return
  mescolando.value = true
  await nextTick()
  const carte = [...(pila.value?.querySelectorAll('.finta') ?? [])]
  await Promise.all(carte.map((c, k) => anima(c, passiCarta(k, carte.length), { duration: DURATA_MESCOLA })))
  mescolando.value = false
}

watch(() => props.mescolate, animaMescola, { flush: 'post' })
</script>

<template>
  <div class="mazzo" :style="{ color: `var(--${mazzo.id})` }">
    <h3>{{ mazzo.titolo }}</h3>

    <button
      ref="pila"
      class="pila"
      :class="{ mescolando }"
      :data-mazzo="mazzo.id"
      :disabled="rimaste === 0"
      :aria-label="`Pesca una carta dal mazzo ${mazzo.titolo}, ${conteggio}`"
      @click="$emit('pesca')"
    >
      <template v-if="mescolando">
        <img
          v-for="k in finte"
          :key="k"
          class="carta finta"
          :src="immagineRetro(mazzo)"
          alt=""
          draggable="false"
        />
      </template>
      <template v-else-if="rimaste > 0">
        <img
          class="carta"
          :style="{ boxShadow: spessore }"
          :src="immagineRetro(mazzo)"
          alt=""
          draggable="false"
        />
        <img class="carta cima" :src="immagineRetro(mazzo)" alt="" draggable="false" />
      </template>
    </button>

    <p>{{ conteggio }}</p>
  </div>
</template>

<style scoped>
.mazzo {
  width: var(--carta);
  text-align: center;
}

h3 {
  font-size: clamp(11px, calc(var(--carta) * 0.11), 18px);
  font-weight: 700;
  line-height: 1.6;
}

p {
  margin-top: 14px;
  color: var(--testo-chiaro);
  font-size: clamp(11px, calc(var(--carta) * 0.08), 14px);
  line-height: 1.3;
  white-space: nowrap;
}

.pila {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 66 / 93;
  border-radius: var(--angoli);
}

.pila .carta {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.pila .finta {
  box-shadow: 0 1px 3px rgb(40 30 40 / 45%);
}

/* La carta in cima si solleva e la sua ombra cresce */
.cima {
  box-shadow: none;
  transition: transform 0.25s, box-shadow 0.25s;
}

@media (hover: hover) {
  .pila:not(.mescolando):hover .cima {
    transform: translate(-3px, -10px) rotate(-1.5deg);
    box-shadow: 6px 16px 18px rgb(75 60 50 / 38%);
  }
}

.pila:not(.mescolando):active .cima {
  transform: translate(-1px, -4px);
}

.pila.mescolando {
  z-index: 1;
  pointer-events: none;
}

/* Mazzo finito: resta il segno del posto */
.pila:disabled {
  border: 2px dashed currentcolor;
  opacity: 0.45;
  cursor: default;
}

.pila:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: 6px;
}

@media (max-width: 600px) {
  p {
    margin-top: 10px;
  }
}
</style>
