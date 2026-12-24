<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { pocoMovimento } from '../data/animazioni'

// Il palloncino fluttua, la corda si piega e si tende, il sasso resta fermo.
// Il disegno è diviso in due immagini della stessa misura: palloncino e corda con il sasso
const emit = defineEmits(['pronto'])
const tela = ref(null)

const LARGA = 493
const ALTA = 752
const MARGINE = 70 // spazio intorno, per non tagliare il palloncino quando si muove
const NODO = { x: 267, y: 378 } // dove la corda si attacca al palloncino
const SASSO = 630 // da qui in giù non si muove niente

let giro = 0
let vivo = true

const carica = async (nome) => {
  const img = new Image()
  img.src = `/assets/sculture/scultura10-${nome}.webp`
  await img.decode()
  return img
}

onMounted(async () => {
  if (pocoMovimento()) return
  let palloncino, corda
  try {
    ;[palloncino, corda] = await Promise.all([carica('palloncino'), carica('corda')])
  } catch {
    return // resta il disegno fermo
  }
  if (!vivo) return
  const ctx = tela.value.getContext('2d')
  const inizio = performance.now()

  const disegna = (ora) => {
    const t = Math.max(0, ora - inizio) / 1000
    // Il movimento parte piano, dopo che la scultura si è posata
    const forza = Math.min(1, t / 2.5) ** 2
    const x = forza * (22 * Math.sin(t * 0.8) + 7 * Math.sin(t * 1.7))
    const y = forza * (-17 + 15 * Math.sin(t * 1.15 + 2.6))
    const gira = forza * (0.07 * Math.sin(t * 0.8 - 0.5) + 0.02 * Math.sin(t * 2.1))
    const pancia = forza * 10 * Math.sin(t * 1.3 + 1)

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, LARGA + MARGINE * 2, ALTA + MARGINE * 2)
    ctx.translate(MARGINE, MARGINE)

    // Sasso fermo
    ctx.drawImage(corda, 0, SASSO, LARGA, ALTA - SASSO, 0, SASSO, LARGA, ALTA - SASSO)

    // Corda a striscioline: in basso sta ferma, in alto segue il palloncino
    const cima = NODO.y + y
    const lunga = SASSO - cima
    for (let r = 0; r < lunga; r += 2) {
      const u = 1 - r / lunga
      const morbido = u * u * (3 - 2 * u)
      const dx = x * morbido + pancia * Math.sin(Math.PI * u) ** 2
      const passo = (SASSO - NODO.y) / lunga
      ctx.drawImage(corda, 0, NODO.y + r * passo, LARGA, 2 * passo, dx, cima + r, LARGA, 2.6)
    }

    // Palloncino: gira intorno al nodo
    ctx.translate(NODO.x + x, NODO.y + y)
    ctx.rotate(gira)
    ctx.drawImage(palloncino, -NODO.x, -NODO.y)
    giro = requestAnimationFrame(disegna)
  }
  disegna(inizio)
  emit('pronto')
})

onBeforeUnmount(() => {
  vivo = false
  cancelAnimationFrame(giro)
})
</script>

<template>
  <canvas
    ref="tela"
    class="tela"
    :width="LARGA + MARGINE * 2"
    :height="ALTA + MARGINE * 2"
    :style="{
      left: `${(-100 * MARGINE) / LARGA}%`,
      top: `${(-100 * MARGINE) / ALTA}%`,
      width: `${100 + (200 * MARGINE) / LARGA}%`,
    }"
  ></canvas>
</template>

<style scoped>
.tela {
  position: absolute;
  pointer-events: none;
}
</style>
