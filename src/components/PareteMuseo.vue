<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { supporto } from '../data/supporti'
import IdeaParete from './IdeaParete.vue'

const props = defineProps({
  idee: { type: Array, required: true },
  // L'idea ingrandita in questo momento: sulla parete resta il posto vuoto
  aperta: { type: String, default: null },
  // Il colore del muro in questo mese
  tinta: { type: String, default: 'none' },
})

defineEmits(['apri'])

// Porta un'idea al centro della vista (per esempio quella appena appesa)
function mostra(id) {
  const p = disposizione.value.posti[id]
  if (p) {
    parete.value.scrollTo({ left: p.x + p.w / 2 - misure.value.larga / 2, behavior: 'smooth' })
  }
}
defineExpose({ mostra })

const parete = ref(null)
const misure = ref({ larga: 0, alta: 0 })
let osservatore = null

// Numero sempre uguale per la stessa idea: posizioni varie ma stabili
function caso(id, giro) {
  let n = 7 + giro * 131
  for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 100003
  return ((n * 7919) % 1000) / 1000
}

// Riempie la parete a colonne, da sinistra a destra: ogni colonna ha una,
// due o tre idee, scelte tra le prossime perché stiano bene insieme
const disposizione = computed(() => {
  const { larga, alta } = misure.value
  if (!alta) return { posti: {}, larghezza: 0 }

  // Parete libera sopra i cordoni. Sul telefono lo sfondo ha il pavimento
  // più basso e in alto c'è il cartello del mese
  const telefono = larga <= 600
  const sopra = telefono ? 74 : alta * 0.055
  const H = telefono ? alta * 0.85 - sopra : alta * 0.7
  const spazio = Math.max(24, alta * 0.05)
  const ideale = H * 0.42
  const code = props.idee.map((i) => ({ id: i.id, r: supporto(i.supporto).larga / supporto(i.supporto).alta }))
  const posti = {}
  let x = spazio * 1.8

  while (code.length) {
    const prima = code.shift()
    const larghezza = (gruppo) =>
      (H - spazio * (gruppo.length - 1)) / gruppo.reduce((t, i) => t + 1 / i.r, 0)
    let scelta = [prima]
    let voto = Math.abs(larghezza(scelta) - ideale)
    const vicine = code.slice(0, 5)
    const prova = (gruppo, salto) => {
      const w = larghezza(gruppo)
      const v = Math.abs(w - ideale) + salto * H * 0.012
      if (w > H * 0.3 && v < voto) [scelta, voto] = [gruppo, v]
    }
    vicine.forEach((b, i) => {
      prova([prima, b], i)
      vicine.slice(i + 1).forEach((c, j) => prova([prima, b, c], i + j))
    })
    for (const i of scelta.slice(1)) code.splice(code.indexOf(i), 1)

    // Ordine casuale nella colonna, così non ci sono sempre le alte in cima
    scelta.sort((a, b) => caso(a.id, 5) - caso(b.id, 5))
    const w = Math.min(larghezza(scelta), H * 0.52, ...scelta.map((i) => H * 0.66 * i.r))
    const pezzi = scelta.map((i) => ({ ...i, w: w * (0.9 + caso(i.id, 1) * 0.1) }))
    const libero = H - pezzi.reduce((t, i) => t + i.w / i.r, 0)
    // Lo spazio che avanza si divide in modo irregolare sopra, sotto e in mezzo
    const pesi = [caso(prima.id, 6) * 0.6 + 0.1, ...pezzi.slice(1).map(() => 1.3), caso(prima.id, 7) * 0.6 + 0.1]
    const totale = pesi.reduce((t, n) => t + n, 0)
    let y = sopra
    pezzi.forEach((i, n) => {
      y += (libero * pesi[n]) / totale
      posti[i.id] = { x: x + (w - i.w) * caso(i.id, 2), y, w: i.w }
      y += i.w / i.r
    })
    x += w + spazio * (1 + caso(prima.id, 4) * 0.5)
  }

  // Poche idee: le centra sulla parete
  const contenuto = x + spazio * 1.6
  const spinta = Math.max(0, (larga - contenuto) / 2)
  for (const p of Object.values(posti)) p.x += spinta
  return { posti, larghezza: Math.max(larga, contenuto) }
})

function stile(idea) {
  const p = disposizione.value.posti[idea.id]
  if (!p) return { visibility: 'hidden' }
  const foglio = !supporto(idea.supporto).buco
  const gira = idea.stile?.gira ?? (caso(idea.id, 3) - 0.5) * (foglio ? 6 : 2)
  return {
    width: `${p.w}px`,
    translate: `${p.x}px ${p.y}px`,
    rotate: `${gira}deg`,
    // Ognuna dondola con il suo ritmo
    '--ritardo': `${Math.min(p.x / 1400, 1.2) + caso(idea.id, 8) * 0.25}s`,
    '--dondolo': `${5 + caso(idea.id, 9) * 4}s`,
    '--quanto': `${foglio ? 1.1 : 0.7}deg`,
  }
}

// La rotella del mouse fa scorrere di lato
function rotella(e) {
  if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
  const p = parete.value
  if (p.scrollWidth <= p.clientWidth) return
  e.preventDefault()
  p.scrollLeft += e.deltaY
}

// Con il mouse si può anche trascinare la parete
const trascina = ref(false)
let presa = null
let spostato = 0
function premi(e) {
  if (e.pointerType !== 'mouse' || e.button) return
  presa = { x: e.clientX, da: parete.value.scrollLeft }
  spostato = 0
}
function muovi(e) {
  if (!presa) return
  spostato = Math.max(spostato, Math.abs(e.clientX - presa.x))
  if (spostato > 5) trascina.value = true
  parete.value.scrollLeft = presa.da - (e.clientX - presa.x)
}
function lascia() {
  presa = null
  trascina.value = false
}
// Un trascinamento non deve aprire l'idea che c'è sotto
function filtraClic(e) {
  if (spostato > 5) e.stopPropagation()
  spostato = 0
}

onMounted(() => {
  osservatore = new ResizeObserver(() => {
    misure.value = { larga: parete.value.clientWidth, alta: parete.value.clientHeight }
  })
  osservatore.observe(parete.value)
  parete.value.addEventListener('wheel', rotella, { passive: false })
  window.addEventListener('pointermove', muovi)
  window.addEventListener('pointerup', lascia)
})

onBeforeUnmount(() => {
  osservatore?.disconnect()
  window.removeEventListener('pointermove', muovi)
  window.removeEventListener('pointerup', lascia)
})
</script>

<template>
  <div
    ref="parete"
    class="parete"
    :class="{ trascina }"
    tabindex="0"
    aria-label="Parete delle idee, scorri di lato"
    @pointerdown="premi"
    @click.capture="filtraClic"
  >
    <ul :style="{ width: `${disposizione.larghezza}px` }">
      <li class="muro" :style="{ filter: tinta }" aria-hidden="true"></li>
      <li class="pavimento" aria-hidden="true"></li>
      <li
        v-for="idea in idee"
        :key="idea.id"
        class="appesa"
        :class="{ nascosta: aperta === idea.id }"
        :style="stile(idea)"
      >
        <button
          :aria-label="`Apri ${idea.titolo || 'idea'}`"
          @click="$emit('apri', idea, $event.currentTarget)"
        >
          <span class="dondola"><IdeaParete :idea="idea" /></span>
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.parete {
  height: 100%;
  overflow: auto hidden;
  cursor: grab;
  scrollbar-width: none;
  user-select: none;
}

.parete::-webkit-scrollbar {
  display: none;
}

.parete:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: -6px;
}

.trascina,
.trascina button {
  cursor: grabbing;
}

/* La parete si ripete per tutta la lunghezza */
ul {
  position: relative;
  min-width: 100%;
  height: 100%;
  list-style: none;
}

/* Il muro prende il colore del mese, cordoni e pavimento restano uguali */
.muro,
.pavimento {
  position: absolute;
  inset: 0;
  background: url('/assets/sfondi/sfondo-diario.webp') left top / auto 100% repeat-x;
}

.pavimento {
  top: auto;
  height: 24.306%;
  background-image: url('/assets/sfondi/diario-pavimento.webp');
}

/* Lo sfondo verticale disegnato per il telefono */
@media (max-width: 600px) {
  .muro {
    background-image: url('/assets/sfondi/sfondo-diario-mobile.webp');
  }

  .pavimento {
    height: 12.318%;
    background-image: url('/assets/sfondi/diario-pavimento-mobile.webp');
  }
}

.appesa {
  position: absolute;
  top: 0;
  left: 0;
  transition: translate 0.6s cubic-bezier(0.3, 1.2, 0.5, 1), width 0.6s;
}

.nascosta {
  visibility: hidden;
}

/* Quando arriva, l'idea cade al suo posto e si assesta oscillando */
button {
  display: block;
  width: 100%;
  text-align: left;
  transform-origin: 50% 0;
  animation: appendi 0.9s var(--ritardo) cubic-bezier(0.3, 0.9, 0.4, 1) backwards;
}

/* Poi dondola appena, come appesa a un chiodo */
.dondola {
  display: block;
  transform-origin: 50% 0;
  animation: dondola var(--dondolo) calc(var(--ritardo) + 0.9s) ease-in-out infinite;
  transition: scale 0.3s cubic-bezier(0.3, 1.6, 0.5, 1);
}

@keyframes appendi {
  0% {
    opacity: 0;
    transform: translateY(-60px) rotate(-7deg);
  }

  45% {
    opacity: 1;
    transform: translateY(0) rotate(4.5deg);
  }

  70% {
    transform: rotate(-2.5deg);
  }

  88% {
    transform: rotate(1deg);
  }
}

@keyframes dondola {
  25% {
    transform: rotate(var(--quanto));
  }

  75% {
    transform: rotate(calc(var(--quanto) * -1));
  }
}

@media (hover: hover) {
  .appesa:hover {
    z-index: 1;
  }

  button:hover .dondola {
    scale: 1.07;
  }
}

button:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: 6px;
}

@media (prefers-reduced-motion: reduce) {
  .appesa,
  button,
  .dondola {
    transition: none;
    animation: none;
  }
}
</style>
