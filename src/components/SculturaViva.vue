<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { pocoMovimento } from '../data/animazioni'
import { creaScena } from '../data/motore'
import { datiScultura } from '../data/sculture'
import { vive } from '../data/scultureVive'

// Prende il posto del disegno fermo e lo fa muovere. Se qualcosa non va, resta il disegno
const props = defineProps({
  id: { type: String, required: true },
})
const emit = defineEmits(['pronto', 'spento'])

const tela = ref(null)
const dati = datiScultura(props.id)
const viva = vive[props.id]
const [su, destra, giu, sinistra] = viva.margine
const larga = dati.larga + destra + sinistra
const alta = dati.alta + su + giu

const stile = computed(() => ({
  left: `${(-100 * sinistra) / dati.larga}%`,
  bottom: `${(-100 * giu) / dati.alta}%`,
  width: `${(100 * larga) / dati.larga}%`,
  aspectRatio: `${larga} / ${alta}`,
}))

let scena = null
let giro = 0
let smontata = false

function perso() {
  cancelAnimationFrame(giro)
  emit('spento')
}

onMounted(async () => {
  if (pocoMovimento()) return
  try {
    // Nitida sugli schermi retina, ma mai più grande del disegno
    const punti = Math.min(1, ((tela.value.clientWidth || larga) * Math.min(devicePixelRatio, 2.5)) / larga)
    tela.value.width = Math.round(larga * punti)
    tela.value.height = Math.round(alta * punti)
    const nuova = await creaScena(tela.value, props.id.replace('scultura', ''), {
      margine: viva.margine,
      larga: dati.larga,
      alta: dati.alta,
    })
    if (smontata) return nuova.butta()
    scena = nuova
  } catch (e) {
    console.warn('Scultura ferma:', e)
    return
  }
  const inizio = performance.now()
  const fotogramma = (ora) => {
    scena.pulisci()
    viva.disegna(scena, Math.max(0, ora - inizio) / 1000)
    giro = requestAnimationFrame(fotogramma)
  }
  fotogramma(inizio)
  emit('pronto')
})

onBeforeUnmount(() => {
  smontata = true
  cancelAnimationFrame(giro)
  emit('spento')
  scena?.butta()
})
</script>

<template>
  <canvas ref="tela" class="tela" :style="stile" @webglcontextlost="!smontata && perso()"></canvas>
</template>

<style scoped>
.tela {
  position: absolute;
  max-width: none;
  pointer-events: none;
}
</style>
