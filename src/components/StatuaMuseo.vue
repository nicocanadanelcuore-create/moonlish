<script setup>
import { computed, ref } from 'vue'
import { datiScultura, immagineScultura } from '../data/sculture'
import { vive } from '../data/scultureVive'
import EffettoCristallo from './EffettoCristallo.vue'
import EffettoPalloncino from './EffettoPalloncino.vue'
import SculturaViva from './SculturaViva.vue'

// Una scultura sul pavimento: il disegno, la sua ombra e, se c'è, la versione animata
const props = defineProps({
  id: { type: String, required: true },
  // Si anima solo quando l'adesivo è atterrato
  viva: { type: Boolean, default: true },
})

const dati = computed(() => datiScultura(props.id))
const animata = ref(false)
</script>

<template>
  <span
    class="statua"
    :style="{ '--rapporto': dati.larga / dati.alta, '--base': `${dati.base[0]}%`, '--largo': `${dati.base[1]}%` }"
  >
    <img :class="{ nascosta: animata && viva }" :src="immagineScultura(id)" alt="" draggable="false" />
    <template v-if="viva">
      <EffettoCristallo v-if="id === 'scultura7'" />
      <EffettoPalloncino v-if="id === 'scultura10'" @pronto="animata = true" />
      <SculturaViva v-if="vive[id]" :id="id" @pronto="animata = true" @spento="animata = false" />
    </template>
  </span>
</template>

<style scoped>
.statua {
  position: absolute;
  bottom: 0;
  left: 50%;
  isolation: isolate;
  width: min(100cqw, 100cqh * var(--rapporto));
  translate: -50%;
}

img {
  display: block;
  width: 100%;
  pointer-events: auto;
}

.nascosta {
  opacity: 0;
}

/* Ombra sotto la base, larga quanto la base del disegno */
.statua::before {
  content: '';
  position: absolute;
  bottom: -2.5%;
  left: calc(var(--base) - 4%);
  z-index: -1;
  width: calc(var(--largo) + 12%);
  height: 8%;
  border-radius: 50%;
  background: #0d0402;
  opacity: 0.7;
  filter: blur(5px);
}
</style>
