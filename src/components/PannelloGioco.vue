<script setup>
// Riquadro disegnato a mano con la fascia colorata in alto
defineProps({
  titolo: { type: String, required: true },
  colore: { type: String, default: 'blu' }, // blu, rosa
  quadretti: { type: Boolean, default: false },
})
</script>

<template>
  <section class="pannello" :class="[colore, { quadretti }]" :aria-label="titolo">
    <header class="testata">
      <slot name="icona" />
      <h2>{{ titolo }}</h2>
      <slot name="comando" />
    </header>

    <div class="corpo">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.pannello {
  --raggio: 24px 20px 26px 18px / 20px 26px 18px 24px;
  /* Tratti di pastello in diagonale */
  --tratti: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420'%3E%3Cfilter id='f' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.018 0.42' numOctaves='3' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 1.7 0 0 -0.78'/%3E%3C/filter%3E%3Crect x='-200' y='-200' width='820' height='820' transform='rotate(-32 210 210)' filter='url(%23f)'/%3E%3C/svg%3E");

  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-rows: var(--testata) minmax(0, 1fr);
  min-width: 0;
  min-height: 0;
}

.blu {
  --fascia: #2a6df0;
  --scritta: #12409f;
}

.rosa {
  --fascia: #f9528d;
  --scritta: #a81f55;
}

/* Foglio e ombra */
.pannello::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -3;
  border-radius: var(--raggio);
  background: #fff4e6;
  box-shadow: 9px 12px 0 rgb(35 25 70 / 36%);
  filter: url(#matita);
}

.quadretti::before {
  background:
    repeating-linear-gradient(90deg, rgb(120 185 215 / 38%) 0 1.5px, transparent 1.5px 44px),
    repeating-linear-gradient(0deg, rgb(120 185 215 / 38%) 0 1.5px, transparent 1.5px 44px),
    #fff4e6;
}

/* Contorno nero a matita, sopra a tutto il fondo */
.pannello::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 5px solid #2b272a;
  border-radius: var(--raggio);
  filter: url(#matita);
  pointer-events: none;
}

.testata {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 26px;
}

.testata::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -2;
  border-bottom: 4px solid #2b272a;
  border-radius: 24px 20px 0 0 / 20px 26px 0 0;
  background: var(--tratti), var(--fascia);
  background-size: 420px, auto;
  filter: url(#matita);
}

h2 {
  color: white;
  font-size: calc(var(--testata) * 0.44);
  font-weight: 800;
  line-height: 1;
  text-shadow:
    -1.5px -1.5px 0 var(--scritta),
    1.5px -1.5px 0 var(--scritta),
    -1.5px 1.5px 0 var(--scritta),
    2.5px 2.5px 0 var(--scritta);
}

.testata :deep(svg) {
  flex: none;
  width: auto;
  height: 72%;
}

.testata :deep(.pulsante) {
  margin-left: auto;
}

.corpo {
  position: relative;
  min-width: 0;
  min-height: 0;
}

@media (max-width: 600px) {
  .pannello::after {
    border-width: 4px;
  }

  .testata {
    gap: 8px;
    padding: 0 16px;
  }
}
</style>
