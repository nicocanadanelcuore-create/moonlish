<script setup>
import { utente } from '../data/utente'
import ProfiloUtente from './ProfiloUtente.vue'
</script>

<template>
  <header class="menu">
    <RouterLink to="/" class="logo">
      <img src="/assets/logo/logo.webp" alt="Possibilia, torna alla Home" />
    </RouterLink>

    <nav class="voci" aria-label="Menu principale">
      <RouterLink to="/" class="home">Home</RouterLink>
      <RouterLink to="/gioco" class="gioco">Gioco</RouterLink>
      <RouterLink to="/diario" class="diario">Diario</RouterLink>
      <ProfiloUtente v-if="utente.id" :key="utente.id" />
    </nav>
  </header>
</template>

<style scoped>
.menu {
  position: sticky;
  top: 0;
  z-index: 10;
  isolation: isolate;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: var(--altezza-menu);
  padding: 0 40px;
  overflow-x: clip;
}

/* Fondo del menu con il tratto disegnato a mano */
.menu::before {
  content: '';
  position: absolute;
  inset: -20px -20px 0;
  z-index: -1;
  border-bottom: 2.5px solid #4b4549;
  background:
    repeating-linear-gradient(121deg, transparent 0 30px, rgb(255 255 255 / 75%) 48px 56px, transparent 78px 137px),
    repeating-linear-gradient(116deg, transparent 0 60px, #fbeedd 90px, transparent 120px 211px),
    #fff8ee;
  filter: url(#pastello);
}

.logo img {
  width: auto;
  height: 50px;
  transition: transform 0.25s;
}

.logo:hover img {
  transform: scale(1.06) rotate(-2deg);
}

.voci {
  display: flex;
  align-items: center;
  gap: 14px;
}

.voci a {
  position: relative;
  isolation: isolate;
  padding: 6px 20px;
  color: #4b4549;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
  transition: transform 0.2s;
}

/* Macchia di pastello dietro la voce */
.voci a::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 2.5px solid transparent;
  border-radius: 20px 14px 22px 13px / 14px 22px 13px 20px;
  background:
    repeating-linear-gradient(121deg, transparent 0 6px, rgb(255 255 255 / 60%) 12px 16px, transparent 24px 47px),
    var(--tinta);
  opacity: 0;
  filter: url(#pastello);
  transition: opacity 0.2s;
}

.voci .home {
  --tinta: #fdeec2;
}

.voci .gioco {
  --tinta: #dce8f8;
}

.voci .diario {
  --tinta: #fae1ea;
}

.voci a:hover {
  transform: translateY(-2px) rotate(-1.5deg);
}

.voci a:hover::before {
  opacity: 0.8;
}

.voci a.router-link-exact-active {
  font-weight: 700;
}

.voci a.router-link-exact-active::before {
  border-color: #4b4549;
  opacity: 1;
}

.voci a:focus-visible,
.logo:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: 4px;
}

/* Telefono */
@media (max-width: 600px) {
  .menu {
    gap: 8px;
    padding: 0 12px;
  }

  .logo img {
    height: 40px;
  }

  .voci {
    gap: 2px;
  }

  .voci a {
    padding: 5px 11px;
    font-size: 14px;
  }
}
</style>
