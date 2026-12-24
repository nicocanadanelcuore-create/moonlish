<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

// Polvere pastello: bianco e colori chiari dei 4 mazzi
const COLORI = ['255 255 255', '214 230 252', '253 220 233', '231 243 200', '255 230 212', '255 246 214']
const QUANTITA = 3 // granelli per ogni piccolo movimento
const DURATA = 1100 // millisecondi di vita

const tela = ref(null)
let ctx = null
let granelli = []
let ultimo = null
let fotogramma = null

function misura() {
  const densita = window.devicePixelRatio || 1
  tela.value.width = window.innerWidth * densita
  tela.value.height = window.innerHeight * densita
  ctx.setTransform(densita, 0, 0, densita, 0, 0)
}

function muovi(evento) {
  if (evento.pointerType !== 'mouse') return
  const { clientX: x, clientY: y } = evento
  const da = ultimo ?? { x, y }
  const passo = Math.hypot(x - da.x, y - da.y)
  if (ultimo && passo < 7) return
  ultimo = { x, y }

  // Con movimenti veloci i granelli riempiono tutto il percorso
  const quanti = Math.min(24, Math.ceil(passo / 12) * QUANTITA)
  for (let i = 0; i < quanti; i++) {
    const t = Math.random()
    const lontano = Math.random() ** 2 * 16
    const verso = Math.random() * Math.PI * 2
    granelli.push({
      x: da.x + (x - da.x) * t + Math.cos(verso) * lontano,
      y: da.y + (y - da.y) * t + Math.sin(verso) * lontano,
      vx: (Math.random() - 0.5) * 16,
      vy: 6 + Math.random() * 20,
      raggio: 0.7 + Math.random() ** 2 * 2,
      colore: COLORI[Math.floor(Math.random() * COLORI.length)],
      brillio: 5 + Math.random() * 9,
      fase: Math.random() * 6,
      durata: DURATA * (0.5 + Math.random() * 0.5),
      nato: performance.now(),
    })
  }
  if (!fotogramma) fotogramma = requestAnimationFrame(disegna)
}

function disegna(ora) {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  granelli = granelli.filter((g) => ora - g.nato < g.durata)

  for (const g of granelli) {
    const t = Math.max(0, (ora - g.nato) / g.durata)
    const luce = (1 - t) * (0.55 + 0.45 * Math.sin(g.fase + t * g.brillio))
    const x = g.x + g.vx * t
    const y = g.y + g.vy * t

    // Alone morbido, poi il granello
    ctx.fillStyle = `rgb(${g.colore} / ${luce * 0.28})`
    ctx.beginPath()
    ctx.arc(x, y, g.raggio * 2.6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = `rgb(${g.colore} / ${luce})`
    ctx.beginPath()
    ctx.arc(x, y, g.raggio, 0, Math.PI * 2)
    ctx.fill()
  }

  fotogramma = granelli.length ? requestAnimationFrame(disegna) : null
}

const fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches

onMounted(() => {
  if (fermo) return
  ctx = tela.value.getContext('2d')
  misura()
  window.addEventListener('resize', misura)
  window.addEventListener('pointermove', muovi)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(fotogramma)
  window.removeEventListener('resize', misura)
  window.removeEventListener('pointermove', muovi)
})
</script>

<template>
  <canvas ref="tela" class="scia" aria-hidden="true"></canvas>
</template>

<style scoped>
.scia {
  position: fixed;
  inset: 0;
  z-index: 1000;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
