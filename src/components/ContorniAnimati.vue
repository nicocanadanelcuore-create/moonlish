<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Quanti file ci sono in public/assets/contorni
const TOTALE = 16
// Quanto ingrossare le linee: 0 = come nel file, 1 = un po' più spesse
const SPESSORE = 1

const props = defineProps({
  // Il vinile, se c'è: i contorni gli stanno intorno
  disco: { type: Object, default: null },
  // Logo e pulsanti: i contorni non ci passano mai sotto
  liberi: { type: Array, default: () => [] },
})

const area = ref(null)
const visibili = ref([])

let prossimoId = 0
let timer = null
let osservatore = null

const caso = (min, max) => min + Math.random() * (max - min)

// Toglie lo spazio vuoto intorno al disegno e ingrossa un po' le linee
const pronti = {}
function prepara(numero) {
  pronti[numero] ??= new Promise((fatto) => {
    const img = new Image()
    img.onerror = () => fatto(null)
    img.onload = () => {
      const scala = Math.min(1, 800 / Math.max(img.width, img.height))
      const w = Math.round(img.width * scala)
      const h = Math.round(img.height * scala)
      const prima = document.createElement('canvas')
      prima.width = w
      prima.height = h
      const c1 = prima.getContext('2d', { willReadFrequently: true })
      c1.drawImage(img, 0, 0, w, h)

      const punti = c1.getImageData(0, 0, w, h).data
      let x1 = w
      let y1 = h
      let x2 = 0
      let y2 = 0
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (punti[(y * w + x) * 4 + 3] > 25) {
            if (x < x1) x1 = x
            if (x > x2) x2 = x
            if (y < y1) y1 = y
            if (y > y2) y2 = y
          }
        }
      }
      if (x2 <= x1 || y2 <= y1) return fatto(null)

      const larga = x2 - x1 + 1
      const alta = y2 - y1 + 1
      const lato = Math.max(larga, alta)
      const spesso = lato * 0.004 * SPESSORE
      const margine = Math.ceil(spesso) + 2
      const dopo = document.createElement('canvas')
      dopo.width = lato + margine * 2
      dopo.height = lato + margine * 2
      const c2 = dopo.getContext('2d')
      const px = margine + (lato - larga) / 2
      const py = margine + (lato - alta) / 2
      for (let i = 0; i < 9; i++) {
        const dx = i ? Math.cos((i * Math.PI) / 4) * spesso : 0
        const dy = i ? Math.sin((i * Math.PI) / 4) * spesso : 0
        c2.drawImage(prima, x1, y1, larga, alta, px + dx, py + dy, larga, alta)
      }
      dopo.toBlob((blob) => fatto(blob && URL.createObjectURL(blob)))
    }
    img.src = `/assets/contorni/contorno${numero}.webp`
  })
  return pronti[numero]
}

// Cerca un posto libero, provando con misure sempre più piccole
function trovaPosto() {
  const zona = area.value.getBoundingClientRect()
  // Il vinile c'è solo nella Home
  const d = props.disco?.getBoundingClientRect()
  const centroX = d ? d.left - zona.left + d.width / 2 : 0
  const centroY = d ? d.top - zona.top + d.height / 2 : 0
  const raggioDisco = d ? (d.width / 2) * 0.8 : 0

  const occupati = [
    ...visibili.value.map((c) => c.spazio),
    ...props.liberi.filter(Boolean).map((elemento) => {
      const r = elemento.getBoundingClientRect()
      return {
        sinistra: r.left - zona.left,
        destra: r.right - zona.left,
        sopra: r.top - zona.top,
        sotto: r.bottom - zona.top,
      }
    }),
  ]

  const base = Math.min(zona.width, zona.height)
  const minimo = base * 0.28
  const massimo = base * 0.62

  for (let prova = 0; prova < 300; prova++) {
    const lato = caso(minimo, massimo - ((massimo - minimo) * prova) / 300)
    const angolo = caso(-10, 10)
    const rad = (Math.abs(angolo) * Math.PI) / 180
    const meta = (lato / 2) * (Math.cos(rad) + Math.sin(rad))

    // Un contorno può uscire un po' dai bordi dello schermo
    const dentro = meta * 0.72
    const x = caso(dentro, zona.width - dentro)
    const y = caso(dentro, zona.height - dentro)
    const spazio = {
      sinistra: x - meta,
      destra: x + meta,
      sopra: y - meta,
      sotto: y + meta,
    }

    // Punto del contorno più vicino al centro del vinile
    const vicinoX = Math.max(spazio.sinistra, Math.min(centroX, spazio.destra))
    const vicinoY = Math.max(spazio.sopra, Math.min(centroY, spazio.sotto))
    if (d && Math.hypot(vicinoX - centroX, vicinoY - centroY) < raggioDisco) continue

    const tocca = occupati.some(
      (o) =>
        spazio.sinistra < o.destra + 6 &&
        spazio.destra > o.sinistra - 6 &&
        spazio.sopra < o.sotto + 6 &&
        spazio.sotto > o.sopra - 6,
    )
    if (!tocca) return { x, y, lato, angolo, spazio }
  }
  return null
}

let attivo = true

async function aggiungi() {
  const massimo = area.value.clientWidth < 700 ? 3 : 5

  if (visibili.value.length < massimo) {
    const inUso = visibili.value.map((c) => c.numero)
    const scelte = Array.from({ length: TOTALE }, (_, i) => i + 1).filter(
      (n) => !inUso.includes(n),
    )
    const numero = scelte[Math.floor(Math.random() * scelte.length)]
    const immagine = await prepara(numero)
    if (!attivo) return

    const posto = immagine && trovaPosto()
    if (posto) {
      visibili.value.push({
        ...posto,
        id: prossimoId++,
        numero,
        immagine,
        durata: caso(7, 12),
      })
    }
  }

  timer = setTimeout(aggiungi, caso(700, 2200))
}

function togli(id) {
  visibili.value = visibili.value.filter((c) => c.id !== id)
}

onMounted(() => {
  // Se la finestra cambia misura si riparte da capo
  osservatore = new ResizeObserver(() => {
    visibili.value = []
  })
  osservatore.observe(area.value)
  timer = setTimeout(aggiungi, 500)
})

onBeforeUnmount(() => {
  attivo = false
  clearTimeout(timer)
  osservatore?.disconnect()
})
</script>

<template>
  <div ref="area" class="contorni" aria-hidden="true">
    <template v-for="c in visibili" :key="c.id">
      <!-- Prima l'ombra, poi il disegno -->
      <img
        v-for="tipo in ['ombra', 'disegno']"
        :key="tipo"
        :class="tipo"
        :src="c.immagine"
        alt=""
        :style="{
          left: `${c.x - c.lato / 2}px`,
          top: `${c.y - c.lato / 2}px`,
          width: `${c.lato}px`,
          height: `${c.lato}px`,
          rotate: `${c.angolo}deg`,
          animationDuration: `${c.durata}s`,
        }"
        @animationend="tipo === 'disegno' && togli(c.id)"
      />
    </template>
  </div>
</template>

<style scoped>
.contorni {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.contorni img {
  position: absolute;
  max-width: none;
  object-fit: contain;
  animation: appari ease-in-out both;
}

/* L'ombra scurisce il colore dello sfondo, non è mai nera */
.contorni .ombra {
  filter: brightness(0) invert(0.62) blur(3px);
  mix-blend-mode: color-burn;
  translate: 0 7px;
}

@keyframes appari {
  0%,
  100% {
    opacity: 0;
    transform: scale(0.94);
  }

  30%,
  70% {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .contorni img {
    animation: none;
  }
}
</style>
