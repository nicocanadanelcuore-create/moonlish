<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { anima, differenza } from '../data/animazioni'
import { caricaGrande } from '../data/diario'
import { supporto } from '../data/supporti'
import IdeaParete from './IdeaParete.vue'

const props = defineProps({
  idea: { type: Object, required: true },
  // L'idea piccola sulla parete: da lì parte e lì ritorna
  origine: { type: Object, required: true },
  // Mentre si elimina, e se non ci si riesce
  occupato: { type: Boolean, default: false },
  errore: { type: String, default: '' },
})

const emit = defineEmits(['chiudi', 'elimina'])

const velo = ref(null)
const quadro = ref(null)
const primo = ref(null)
const fotoIntera = ref(false)
const conferma = ref(false)
let chiudendo = false

const s = supporto(props.idea.supporto)
const data = props.idea.data.toLocaleDateString('it-IT', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

function passi() {
  const { x, y, scala } = differenza(
    props.origine.getBoundingClientRect(),
    quadro.value.getBoundingClientRect(),
  )
  return [{ transform: `translate(${x}px, ${y}px) scale(${scala})` }, { transform: 'none' }]
}

async function chiudi() {
  if (chiudendo) return
  chiudendo = true
  fotoIntera.value = false
  await nextTick()
  anima(velo.value, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'both' })
  await anima(quadro.value, passi().reverse(), { duration: 300, easing: 'ease-in', fill: 'both' })
  emit('chiudi')
}

function tasto(e) {
  if (e.key === 'Escape') chiudi()
}

onMounted(() => {
  caricaGrande(props.idea)
  anima(velo.value, [{ opacity: 0 }, { opacity: 1 }], { duration: 350 })
  anima(quadro.value, passi(), { duration: 480, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.12)' })
  primo.value.focus({ preventScroll: true })
  window.addEventListener('keydown', tasto)
})
onBeforeUnmount(() => window.removeEventListener('keydown', tasto))
</script>

<template>
  <Teleport to="body">
    <div class="grande" role="dialog" aria-modal="true" :aria-label="idea.titolo || 'Idea'" @click.self="chiudi">
      <div ref="velo" class="velo"></div>

      <div class="palco" @click.self="chiudi">
        <img v-if="fotoIntera" class="foto-intera" :src="idea.grande || idea.immagine" :alt="idea.titolo || 'Foto intera'" />
        <div
          v-show="!fotoIntera"
          ref="quadro"
          class="quadro"
          :style="{ '--rapporto': s.larga / s.alta }"
        >
          <IdeaParete :idea="idea" intera />
        </div>
      </div>

      <div class="barra">
        <p>
          <strong v-if="idea.titolo">{{ idea.titolo }}</strong>
          <span v-if="errore" role="alert">{{ errore }}</span>
          <span v-else>{{ data }}</span>
        </p>
        <div class="azioni">
          <button v-if="idea.immagine" class="piccolo" @click="fotoIntera = !fotoIntera">
            {{ fotoIntera ? 'Con la cornice' : 'Foto intera' }}
          </button>
          <button v-if="!conferma" class="piccolo" @click="conferma = true">Elimina</button>
          <button v-else class="piccolo rosso" :disabled="occupato" @click="emit('elimina', idea)">
            {{ occupato ? 'Un attimo…' : 'Sì, elimina' }}
          </button>
          <button ref="primo" class="piccolo" @click="chiudi">Chiudi</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.grande {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
}

.velo {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: rgb(40 32 45 / 66%);
}

.palco {
  display: grid;
  place-items: center;
  min-height: 0;
  padding: 26px 20px 14px;
}

.quadro {
  width: min(92vw, 860px, calc((100dvh - 130px) * var(--rapporto)));
}

.foto-intera {
  max-width: 100%;
  max-height: calc(100dvh - 130px);
  border-radius: 6px;
  box-shadow: 0 20px 50px rgb(0 0 0 / 40%);
}

.barra {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 30px;
  max-width: calc(100vw - 24px);
  margin: 0 auto 18px;
  padding: 11px 20px;
  color: #4b4549;
}

.barra::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 3px solid #4b4549;
  border-radius: 20px 14px 22px 13px / 14px 22px 13px 20px;
  background: #fffaf2;
  filter: url(#pastello);
}

p {
  display: grid;
  max-width: 340px;
  font-size: 14px;
  line-height: 1.35;
}

p strong {
  overflow: hidden;
  font-size: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.azioni {
  display: flex;
  gap: 4px;
}

.piccolo {
  padding: 8px 12px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.piccolo:hover {
  background: var(--emozioni-chiaro);
}

.piccolo:focus-visible {
  outline: 2px solid #4b4549;
}

.rosso {
  background: #c33a3a;
  color: white;
}

.rosso:hover {
  background: #a92c2c;
}
</style>
