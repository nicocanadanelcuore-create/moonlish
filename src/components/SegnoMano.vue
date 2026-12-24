<script setup>
// Segni a matita che si disegnano da soli: vanno messi dentro la parola da evidenziare
defineProps({
  tipo: { type: String, default: 'linea' }, // linea, doppia, onda, cerchio
  ritardo: { type: Number, default: 0 }, // secondi
})

const SEGNI = {
  linea: ['M2 7 C 22 2, 45 10, 62 5 S 90 4, 98 6'],
  doppia: ['M2 4 C 25 1, 55 7, 98 3', 'M9 9 C 35 6, 60 11, 88 8'],
  onda: ['M1 6 Q 7 0, 13 6 T 25 6 T 37 6 T 49 6 T 61 6 T 73 6 T 85 6 T 98 5'],
  cerchio: ['M70 9 C 38 -5, 4 16, 4 52 C 4 90, 42 104, 70 92 C 100 78, 104 38, 84 17 C 68 0, 40 0, 22 16'],
}
</script>

<template>
  <svg
    :class="['segno', tipo]"
    :viewBox="tipo === 'cerchio' ? '0 0 100 100' : '0 0 100 12'"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      v-for="(d, i) in SEGNI[tipo]"
      :key="d"
      :d="d"
      :style="{ animationDelay: `${ritardo + i * 0.25}s` }"
    />
  </svg>
</template>

<style scoped>
.segno {
  position: absolute;
  bottom: -0.34em;
  left: -2%;
  width: 104%;
  height: 0.42em;
  overflow: visible;
  fill: none;
  stroke: currentcolor;
  stroke-width: 2.5;
  stroke-linecap: round;
  pointer-events: none;
}

.segno.doppia {
  bottom: -0.5em;
  height: 0.55em;
}

.segno.cerchio {
  inset: -14% -18%;
  width: 136%;
  height: 128%;
  stroke-width: 2.2;
}

path {
  vector-effect: non-scaling-stroke;
  animation: disegna 0.55s ease-out both;
}

/* Il segno compare da sinistra a destra, come tracciato in quel momento */
@keyframes disegna {
  from {
    clip-path: inset(-20px 100% -20px -20px);
  }

  to {
    clip-path: inset(-20px);
  }
}

@media (prefers-reduced-motion: reduce) {
  path {
    animation: none;
  }
}
</style>
