<script setup>
// Il cavallo di cristallo: una luce arcobaleno che scorre sulle facce,
// un lampo che lo attraversa e stelline che si accendono qua e là
const luccichii = [
  // x, y in % del disegno; grandezza in % della larghezza; attesa e durata in secondi
  [47, 21, 15, 0, 3.4],
  [61, 5, 11, 1.5, 4.1],
  [76, 39, 21, 0.8, 3.8],
  [34, 50, 14, 2.4, 4.4],
  [61, 63, 17, 3.1, 3.9],
  [88, 17, 12, 2, 4.7],
  [17, 40, 13, 0.4, 4.3],
  [7, 61, 11, 3.4, 5],
  [73, 30, 9, 1.1, 3.1],
  [44, 41, 10, 2.8, 3.6],
  [84, 69, 12, 1.8, 4.5],
  [24, 72, 10, 4, 4.2],
]
</script>

<template>
  <span class="cristallo" aria-hidden="true">
    <span class="facce"><span class="arcobaleno"></span></span>
    <span class="facce lampo"><span class="striscia"></span></span>
    <svg
      v-for="([x, y, g, attesa, durata], i) in luccichii"
      :key="i"
      class="stella"
      viewBox="-10 -10 20 20"
      :style="{ left: `${x}%`, top: `${y}%`, width: `${g}%`, '--attesa': `${attesa}s`, '--durata': `${durata}s` }"
    >
      <circle r="4.5" />
      <path d="M0-10C.7-2.2 2.2-.7 10 0 2.2.7.7 2.2 0 10-.7 2.2-2.2.7-10 0-2.2-.7-.7-2.2 0-10Z" />
    </svg>
  </span>
</template>

<style scoped>
.cristallo {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* La luce resta dentro il cavallo e non tocca il piedistallo */
.facce {
  --cavallo: url('/assets/sculture/scultura7.webp') 0 0 / 100% 100% no-repeat;
  --sopra: linear-gradient(black 74%, transparent 78%);

  position: absolute;
  inset: 0;
  overflow: hidden;
  -webkit-mask: var(--cavallo), var(--sopra);
  -webkit-mask-composite: source-in;
  mask: var(--cavallo), var(--sopra);
  mask-composite: intersect;
  mix-blend-mode: soft-light;
}

.arcobaleno {
  position: absolute;
  inset: 0;
  background: linear-gradient(
      115deg,
      #ff9ad5,
      #ffe9a0 16%,
      #a5ffd9 32%,
      #8fc6ff 50%,
      #ff9ad5 66%,
      #ffe9a0 82%,
      #a5ffd9
    )
    0 0 / 300% 100%;
  opacity: 0.6;
  animation: scorre 7s ease-in-out infinite alternate;
}

.lampo {
  mix-blend-mode: screen;
}

.striscia {
  position: absolute;
  top: -20%;
  bottom: -20%;
  left: 0;
  width: 34%;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 75%) 45%, rgb(255 255 255 / 25%) 60%, transparent);
  transform: translateX(-160%) rotate(18deg);
  animation: attraversa 5.5s 0.8s ease-in-out infinite;
}

.stella {
  position: absolute;
  overflow: visible;
  translate: -50% -50%;
  opacity: 0;
  animation: brilla var(--durata) var(--attesa) ease-in-out infinite;
}

.stella path {
  fill: white;
}

/* Alone morbido, per vederle anche sulle facce chiare */
.stella circle {
  fill: #dff1ff;
  opacity: 0.75;
  filter: blur(2.2px);
}

@keyframes scorre {
  to {
    background-position: 100% 0;
  }
}

@keyframes attraversa {
  45%,
  100% {
    transform: translateX(380%) rotate(18deg);
  }
}

@keyframes brilla {
  0%,
  34%,
  100% {
    opacity: 0;
    transform: scale(0) rotate(-35deg);
  }

  12% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }

  20% {
    opacity: 0.85;
    transform: scale(0.72) rotate(8deg);
  }

  25% {
    opacity: 1;
    transform: scale(0.95) rotate(14deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .arcobaleno,
  .striscia,
  .stella {
    animation: none;
  }
}
</style>
