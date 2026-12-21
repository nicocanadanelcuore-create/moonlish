<script setup>
const mazzi = [
  { titolo: 'Personaggi', nome: 'personaggio', colore: 'personaggi' },
  { titolo: 'Emozioni', nome: 'emozione', colore: 'emozioni' },
  { titolo: 'Ambienti', nome: 'luogo', colore: 'ambienti' },
  { titolo: 'Eventi', nome: 'evento', colore: 'eventi' },
]
</script>

<template>
  <main class="prova">
    <img class="logo" src="/assets/logo/logo.png" alt="Possibilia" />

    <section
      v-for="mazzo in mazzi"
      :key="mazzo.nome"
      class="mazzo"
      :style="{
        background: `var(--${mazzo.colore}-chiaro)`,
        color: `var(--${mazzo.colore})`,
      }"
    >
      <h2>{{ mazzo.titolo }}</h2>
      <div class="carte">
        <img :src="`/assets/carte/${mazzo.nome}retro.png`" :alt="`${mazzo.nome}retro`" />
        <img
          v-for="n in 22"
          :key="n"
          :src="`/assets/carte/${mazzo.nome}${n}.png`"
          :alt="`${mazzo.nome}${n}`"
        />
      </div>
    </section>
  </main>
</template>

<style scoped>
.prova {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 20px;
}

.logo {
  width: 260px;
  margin: 0 auto 32px;
}

.mazzo {
  margin-bottom: 24px;
  padding: 20px;
  border-radius: 16px;
}

.carte {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 10px;
  margin-top: 12px;
}

.carte img {
  width: 100%;
  aspect-ratio: 66 / 93;
  font-size: 11px;
}
</style>