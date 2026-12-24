<script setup>
// Francobollo con un'illustrazione delle carte e il timbro sopra
defineProps({
  carta: { type: String, required: true },
  data: { type: Date, default: () => new Date() },
})
</script>

<template>
  <span class="bollo">
    <span class="dentelli">
      <span class="foto"><img :src="`/assets/carte/${carta}.webp`" alt="" draggable="false" /></span>
    </span>
    <svg viewBox="0 0 120 80" aria-hidden="true">
      <circle cx="34" cy="40" r="28" />
      <circle cx="34" cy="40" r="19" />
      <text x="34" y="44">{{ data.getDate() }}.{{ data.getMonth() + 1 }}</text>
      <path d="M64 22q8-6 16 0t16 0 16 0M66 34q8-6 16 0t16 0 16 0M66 46q8-6 16 0t16 0 16 0M64 58q8-6 16 0t16 0 16 0" />
    </svg>
  </span>
</template>

<style scoped>
.bollo {
  position: absolute;
  display: block;
  container-type: inline-size;
  aspect-ratio: 1 / 1.16;
  filter: drop-shadow(0 1px 1.5px rgb(60 45 40 / 42%));
}

/* Bordo bianco con i dentelli tutto intorno */
.dentelli {
  position: absolute;
  inset: 0;
  padding: 9cqw;
  background: #fffdf8;
  mask:
    radial-gradient(circle at 50% 50%, transparent 3.1cqw, black 3.5cqw) -5cqw -5cqw / 10cqw 9.667cqw,
    linear-gradient(black, black) center / 90cqw calc(100% - 10cqw) no-repeat;
}

/* Da vicino: si vede il personaggio e non il testo della carta */
.foto {
  position: relative;
  display: block;
  height: 100%;
  overflow: hidden;
}

.foto img {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 140%;
  max-width: none;
  translate: -50% -40%;
}

svg {
  position: absolute;
  bottom: -8%;
  left: -34%;
  width: 104%;
  overflow: visible;
  fill: none;
  stroke: #3d3552;
  stroke-width: 2.4;
  opacity: 0.6;
  rotate: -14deg;
}

text {
  fill: #3d3552;
  stroke: none;
  font: 700 13px var(--font);
  text-anchor: middle;
}
</style>
