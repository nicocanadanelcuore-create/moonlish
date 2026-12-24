<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { anima, differenza } from '../data/animazioni'
import { immagineRetro, mazzi } from '../data/carte'

const props = defineProps({
  carte: { type: Array, required: true },
  // La carta che in questo momento è ingrandita
  aperta: { type: String, default: null },
})

defineEmits(['apri'])

const retri = Object.fromEntries(mazzi.map((m) => [m.id, immagineRetro(m)]))

const RAPPORTO = 93 / 66

const tavolo = ref(null)
const metro = ref(null)
const spazio = ref({ larga: 0, alta: 0, carta: 0 })
let osservatore = null

// Trova righe e misura delle carte perché stiano sempre tutte sul tavolo
const disposizione = computed(() => {
  const n = props.carte.length
  const { larga, alta, carta } = spazio.value
  if (!n || !carta) return { carte: [], w: carta }

  for (let scala = 1; scala > 0.2; scala -= 0.04) {
    const w = carta * scala
    const h = w * RAPPORTO
    for (let righe = 1; righe <= 6; righe++) {
      const perRiga = Math.ceil(n / righe)
      const passo = perRiga > 1 ? Math.min(w * 0.74, (larga - w) / (perRiga - 1)) : 0
      const spazioRighe = h + 14
      const altezza = spazioRighe * righe - 14
      if (w > larga || altezza > alta || (perRiga > 1 && passo < w * 0.34)) continue

      return {
        w,
        carte: props.carte.map((_, i) => {
          const riga = Math.floor(i / perRiga)
          const inRiga = Math.min(perRiga, n - riga * perRiga)
          const larghezzaRiga = w + passo * (inRiga - 1)
          return {
            x: (larga - larghezzaRiga) / 2 + (i - riga * perRiga) * passo,
            y: (alta - altezza) / 2 + riga * spazioRighe,
          }
        }),
      }
    }
  }
  return { carte: props.carte.map(() => ({ x: 0, y: 0 })), w: carta * 0.2 }
})

const mazzoDi = (el) => document.querySelector(`[data-mazzo="${el.dataset.da}"]`)

// La carta si solleva dal mazzo, vola sul tavolo, si gira e si posa
async function arriva(el, fatto) {
  const volo = el.querySelector('.volo')
  const { x, y, scala } = differenza(mazzoDi(el).getBoundingClientRect(), el.getBoundingClientRect())
  const piano = `perspective(1400px)`

  el.classList.add('in-volo')
  await anima(
    volo,
    [
      {
        transform: `${piano} translate(${x}px, ${y}px) scale(${scala}) rotateY(-180deg)`,
        boxShadow: '0 2px 5px rgb(75 60 50 / 25%)',
        easing: 'ease-out',
      },
      {
        offset: 0.22,
        transform: `${piano} translate(${x}px, ${y - 34}px) scale(${scala * 1.08}) rotateY(-180deg)`,
        boxShadow: '0 26px 30px rgb(75 60 50 / 36%)',
        easing: 'ease-in-out',
      },
      {
        offset: 0.8,
        transform: `${piano} translate(0, -22px) scale(1.1) rotateY(0deg)`,
        boxShadow: '0 30px 34px rgb(75 60 50 / 36%)',
        easing: 'ease-in',
      },
      {
        transform: `${piano} translate(0, 0) scale(1) rotateY(0deg)`,
        boxShadow: '0 3px 8px rgb(75 60 50 / 26%)',
      },
    ],
    { duration: 1000 },
  )
  el.classList.remove('in-volo')
  fatto()
}

// Con Ricomincia le carte si girano e tornano nei loro mazzi
async function torna(el, fatto) {
  const { x, y, scala } = differenza(mazzoDi(el).getBoundingClientRect(), el.getBoundingClientRect())
  await anima(
    el.querySelector('.volo'),
    [
      { transform: 'perspective(1400px) translate(0, 0) scale(1) rotateY(0deg)' },
      {
        transform: `perspective(1400px) translate(${x}px, ${y}px) scale(${scala}) rotateY(-180deg)`,
      },
    ],
    { duration: 520, delay: Math.min(Number(el.style.zIndex) * 18, 350), easing: 'ease-in-out' },
  )
  fatto()
}

function misura() {
  spazio.value = {
    larga: tavolo.value.clientWidth,
    alta: tavolo.value.clientHeight,
    carta: metro.value.offsetWidth,
  }
}

onMounted(() => {
  osservatore = new ResizeObserver(misura)
  osservatore.observe(tavolo.value)
  osservatore.observe(metro.value)
})

onBeforeUnmount(() => osservatore?.disconnect())
</script>

<template>
  <div ref="tavolo" class="tavolo">
    <span ref="metro" class="metro" aria-hidden="true"></span>

    <div v-if="!carte.length" class="invito">
      <p>Clicca su un mazzo<br />per pescare la prima carta</p>
      <p class="aiutino">È la prima volta? Clicca su <strong>?</strong> per leggere le regole</p>
    </div>

    <TransitionGroup
      tag="ul"
      :css="false"
      aria-label="Carte pescate"
      aria-live="polite"
      @enter="arriva"
      @leave="torna"
    >
      <li
        v-for="(carta, i) in carte"
        :key="carta.id"
        :data-da="carta.mazzo"
        :class="{ nascosta: aperta === carta.id }"
        :style="{
          width: `${disposizione.w}px`,
          translate: `${disposizione.carte[i]?.x ?? 0}px ${disposizione.carte[i]?.y ?? 0}px`,
          zIndex: i,
        }"
      >
        <button
          class="volo"
          :aria-label="`${carta.titolo}, ingrandisci`"
          @click="$emit('apri', carta, $event.currentTarget)"
        >
          <img class="carta fronte" :src="carta.immagine" alt="" draggable="false" />
          <img class="carta retro" :src="retri[carta.mazzo]" alt="" draggable="false" />
        </button>
      </li>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.tavolo {
  position: relative;
  min-height: 0;
}

/* Elemento invisibile che dice quanto è larga una carta sul tavolo */
.metro {
  position: absolute;
  width: var(--carta-tavolo);
  visibility: hidden;
}

.invito {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 14px;
  color: var(--testo-chiaro);
  font-size: 18px;
  text-align: center;
}

.aiutino {
  text-wrap: balance;
  font-size: 15px;
}

ul {
  list-style: none;
}

li {
  position: absolute;
  top: 0;
  left: 0;
  transition: translate 0.5s ease, width 0.5s ease;
}

.in-volo {
  z-index: 200 !important;
  pointer-events: none;
}

.nascosta {
  visibility: hidden;
}

.volo {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 66 / 93;
  border-radius: var(--angoli);
  box-shadow: 0 3px 8px rgb(75 60 50 / 26%);
  cursor: zoom-in;
  transform-style: preserve-3d;
  transition: transform 0.2s, box-shadow 0.2s;
}

.volo .carta {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  box-shadow: none;
  backface-visibility: hidden;
}

.retro {
  transform: rotateY(180deg);
}

@media (hover: hover) {
  .volo:hover {
    transform: translateY(-10px);
    box-shadow: 0 14px 18px rgb(75 60 50 / 34%);
  }
}

.volo:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: 3px;
}
</style>
