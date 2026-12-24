<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { anima, differenza } from '../data/animazioni'

const props = defineProps({
  carta: { type: Object, required: true },
  // La carta piccola sul tavolo: da lì parte e lì ritorna
  origine: { type: Object, required: true },
  // La zona in cui centrare la carta grande
  zona: { type: Object, required: true },
})

const emit = defineEmits(['chiudi'])

const velo = ref(null)
const grande = ref(null)
const posto = ref({})
let chiudendo = false

function sistema() {
  // Sul telefono usa tutto lo schermo, sul computer solo il lato del tavolo
  const verticale = window.matchMedia('(orientation: portrait)').matches
  const z = verticale
    ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
    : props.zona.getBoundingClientRect()
  const larga = Math.min(z.width * 0.94, (z.height * 0.93 * 66) / 93)
  posto.value = {
    width: `${larga}px`,
    left: `${z.left + (z.width - larga) / 2}px`,
    top: `${z.top + (z.height - (larga * 93) / 66) / 2}px`,
  }
}

function passi() {
  const { x, y, scala } = differenza(
    props.origine.getBoundingClientRect(),
    grande.value.getBoundingClientRect(),
  )
  return [
    { transform: `translate(${x}px, ${y}px) scale(${scala})` },
    { transform: 'none' },
  ]
}

async function chiudi() {
  if (chiudendo) return
  chiudendo = true
  anima(velo.value, [{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'both' })
  await anima(grande.value, passi().reverse(), { duration: 280, easing: 'ease-in', fill: 'both' })
  emit('chiudi')
}

function tasto(evento) {
  if (evento.key === 'Escape') chiudi()
}

sistema()

onMounted(() => {
  anima(velo.value, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
  anima(grande.value, passi(), { duration: 380, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.1)' })
  grande.value.focus({ preventScroll: true })
  window.addEventListener('keydown', tasto)
  window.addEventListener('resize', sistema)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', tasto)
  window.removeEventListener('resize', sistema)
})
</script>

<template>
  <Teleport to="body">
    <div class="ingrandita" role="dialog" aria-modal="true" :aria-label="carta.titolo" @click="chiudi">
      <div ref="velo" class="velo"></div>
      <button ref="grande" class="grande" :style="posto" :aria-label="`${carta.titolo}, chiudi`">
        <img class="carta" :src="carta.immagine" :alt="carta.titolo" draggable="false" />
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.ingrandita {
  position: fixed;
  inset: 0;
  z-index: 100;
  cursor: zoom-out;
}

.velo {
  position: absolute;
  inset: 0;
  background: rgb(75 60 50 / 42%);
}

.grande {
  position: absolute;
  cursor: zoom-out;
  outline: none;
}

.grande .carta {
  width: 100%;
  box-shadow: 0 24px 50px rgb(50 38 30 / 42%);
}
</style>
