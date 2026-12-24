<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { esci, utente } from '../data/utente'

const aperto = ref(false)
const senzaFoto = ref(false)
const profilo = ref(null)

function fuori(e) {
  if (!profilo.value?.contains(e.target)) aperto.value = false
}
function tasto(e) {
  if (e.key === 'Escape') aperto.value = false
}
onMounted(() => {
  window.addEventListener('pointerdown', fuori)
  window.addEventListener('keydown', tasto)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', fuori)
  window.removeEventListener('keydown', tasto)
})
</script>

<template>
  <div ref="profilo" class="profilo">
    <button class="tondo" :aria-expanded="aperto" aria-label="Il tuo profilo" @click="aperto = !aperto">
      <!-- Senza foto, o se non si carica, c'è l'iniziale del nome -->
      <img
        v-if="utente.foto && !senzaFoto"
        :src="utente.foto"
        alt=""
        referrerpolicy="no-referrer"
        @error="senzaFoto = true"
      />
      <span v-else>{{ utente.nome.charAt(0).toUpperCase() }}</span>
    </button>

    <div v-if="aperto" class="tendina">
      <strong>{{ utente.nome }}</strong>
      <button @click="esci">Esci</button>
    </div>
  </div>
</template>

<style scoped>
.profilo {
  position: relative;
  flex: none;
  /* Il centro del cerchio è in linea con ? e pennello del Diario */
  margin-right: -9px;
}

.tondo {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  overflow: hidden;
  border: 2.5px solid #4b4549;
  border-radius: 50% 47% 52% 48% / 48% 52% 47% 50%;
  background: #fae1ea;
  color: var(--emozioni);
  font-size: 18px;
  font-weight: 700;
  transition: transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
}

.tondo:hover {
  transform: scale(1.08) rotate(-5deg);
}

.tondo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.tendina {
  position: absolute;
  top: calc(100% + 14px);
  right: 0;
  isolation: isolate;
  display: grid;
  justify-items: center;
  gap: 8px;
  width: max-content;
  max-width: 240px;
  padding: 16px 24px 14px;
  color: #4b4549;
  font-size: 15px;
  text-align: center;
  overflow-wrap: anywhere;
  animation: scendi 0.25s cubic-bezier(0.2, 0.9, 0.3, 1.3);
}

.tendina::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 2.5px solid #4b4549;
  border-radius: 20px 14px 22px 13px / 14px 22px 13px 20px;
  background: #fffaf2;
  filter: url(#pastello);
}

.tendina button {
  padding: 4px 12px;
  color: var(--personaggi);
  font-weight: 700;
  text-decoration: underline;
}

button:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: 3px;
}

@keyframes scendi {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
}

@media (max-width: 600px) {
  .profilo {
    margin-right: 4px;
  }

  .tondo {
    width: 34px;
    height: 34px;
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tendina {
    animation: none;
  }
}
</style>
