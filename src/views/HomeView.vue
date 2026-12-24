<script setup>
import { ref } from 'vue'
import ContorniAnimati from '../components/ContorniAnimati.vue'

const disco = ref(null)
const logo = ref(null)
const pulsanti = ref(null)
const contatti = ref(null)
</script>

<template>
  <main class="home">
    <!-- 1. Sfondo -->
    <picture>
      <source media="(orientation: portrait)" srcset="/assets/sfondi/sfondo-home-mobile.webp" />
      <img class="sfondo" src="/assets/sfondi/sfondo-home.webp" alt="" />
    </picture>

    <!-- 2. Contorni che appaiono e spariscono -->
    <ContorniAnimati :disco="disco" :liberi="[logo, pulsanti, contatti]" />

    <!-- 3. Vinile che gira -->
    <div ref="disco" class="disco">
      <img class="ombra" src="/assets/sfondi/vinile.webp" alt="" />
      <img class="vinile" src="/assets/sfondi/vinile.webp" alt="" />
    </div>

    <!-- 4. Logo e pulsanti -->
    <h1 ref="logo" class="logo">
      <img src="/assets/logo/logo.webp" alt="Possibilia" />
    </h1>

    <div ref="pulsanti" class="pulsanti">
      <RouterLink to="/gioco" class="pulsante">Gioca</RouterLink>
      <RouterLink to="/diario" class="pulsante rosa">Diario delle idee</RouterLink>
    </div>

    <p ref="contatti" class="contatti">
      Moonlish · Nicola Palamini ·
      <a href="https://www.instagram.com/moonlish.it" target="_blank" rel="noopener">@Moonlish.it</a>
    </p>
  </main>
</template>

<style scoped>
.home {
  position: relative;
  container-type: size;
  height: calc(100dvh - var(--altezza-menu));
  min-height: 480px;
  overflow: hidden;
}

.sfondo {
  filter: hue-rotate(0deg);
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* I colori fanno un giro completo in 80 secondi */
  animation: cambia-colore 80s linear infinite;
}

@keyframes cambia-colore {
  to {
    filter: hue-rotate(360deg);
  }
}

.logo,
.pulsanti {
  position: absolute;
  left: 50%;
  translate: -50% -50%;
}

.disco {
  --lato: min(88cqh, 56cqw);

  position: absolute;
  top: calc(48% - var(--lato) / 2);
  left: calc(50% - var(--lato) / 2);
  width: var(--lato);
  height: var(--lato);
}

.vinile,
.ombra {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.vinile {
  animation: gira 22s linear infinite;
}

/* Copia sfocata del vinile, ferma sotto: scurisce il colore dello sfondo */
.ombra {
  filter: brightness(0) invert(0.68) blur(14px);
  mix-blend-mode: color-burn;
  translate: 0 16px;
}

@keyframes gira {
  to {
    transform: rotate(360deg);
  }
}

.logo {
  top: 43%;
  width: min(108cqh, 66cqw);
}

.logo img {
  width: 100%;
}

/* Quando ci passi sopra il logo si scuote e si gonfia un po' */
.logo:hover img {
  animation: saluta 0.8s ease-in-out;
}

@keyframes saluta {
  20% {
    transform: scale(1.05) rotate(-2.5deg);
  }

  45% {
    transform: scale(1.07) rotate(2deg);
  }

  70% {
    transform: scale(1.03) rotate(-1deg);
  }
}

.pulsanti {
  top: 83%;
  display: flex;
  gap: 32px;
  width: max-content;
}

.contatti {
  position: absolute;
  right: 24px;
  bottom: 16px;
  color: rgb(35 33 35 / 70%);
  font-size: 13px;
  font-weight: 400;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.contatti a {
  text-decoration: none;
}

.contatti a:hover {
  text-decoration: underline;
}

/* Tablet e telefono in verticale */
@media (orientation: portrait) {
  .disco {
    --lato: min(108cqw, 62cqh);

    top: calc(46% - var(--lato) / 2);
  }

  .logo {
    top: 42%;
    width: min(94cqw, 70cqh);
  }

  .pulsanti {
    top: 78%;
    flex-direction: column;
    gap: 22px;
  }
}

@media (max-width: 600px) {
  .contatti {
    right: 0;
    bottom: 12px;
    left: 0;
    font-size: 12px;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sfondo,
  .vinile,
  .logo:hover img {
    animation: none;
  }
}
</style>
