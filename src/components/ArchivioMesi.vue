<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { mesiConIdee, sculturaDelMese } from '../data/diario'
import { inizioMese, nomeMese, tintaMese } from '../data/mesi'
import { immagineScultura } from '../data/sculture'
import IdeaParete from './IdeaParete.vue'
import SegnoMano from './SegnoMano.vue'

const props = defineProps({
  mese: { type: Date, required: true },
})
const emit = defineEmits(['chiudi', 'vai'])

const chiusura = ref(null)

// Il mese di oggi c'è sempre, anche se ancora vuoto
const adesso = inizioMese(new Date())
const sale = mesiConIdee()
if (!sale.some((s) => s.mese.getTime() === adesso.getTime())) sale.unshift({ mese: adesso, idee: [] })

const quante = (n) => (n === 0 ? 'Ancora vuota' : n === 1 ? '1 idea' : `${n} idee`)

function tasto(e) {
  if (e.key === 'Escape') emit('chiudi')
}
onMounted(() => {
  chiusura.value.focus()
  window.addEventListener('keydown', tasto)
})
onBeforeUnmount(() => window.removeEventListener('keydown', tasto))
</script>

<template>
  <Teleport to="body">
    <div class="velo" role="dialog" aria-modal="true" aria-labelledby="titolo-archivio" @click.self="emit('chiudi')">
      <div class="foglio">
        <button ref="chiusura" class="chiudi" aria-label="Chiudi" @click="emit('chiudi')">×</button>

        <div class="contenuto">
          <h2 id="titolo-archivio">
            <span>Archivio del museo<SegnoMano tipo="doppia" :ritardo="0.25" /></span>
          </h2>
          <p class="sotto">Ogni mese è una sala, con il suo colore.</p>

          <ul>
            <li v-for="(s, i) in sale" :key="s.mese.getTime()" :style="{ '--ritardo': `${i * 0.06}s` }">
              <button
                class="sala"
                :class="{ attuale: s.mese.getTime() === props.mese.getTime() }"
                @click="emit('vai', s.mese)"
              >
                <span class="stanza">
                  <span class="muro" :style="{ filter: tintaMese(s.mese) }"></span>
                  <span class="pavimento"></span>
                  <span class="opere">
                    <span v-for="idea in s.idee.slice(0, 3)" :key="idea.id" class="opera">
                      <IdeaParete :idea="idea" />
                    </span>
                  </span>
                  <img v-if="sculturaDelMese(s.mese)" class="scultura" :src="immagineScultura(sculturaDelMese(s.mese))" alt="" />
                </span>
                <strong>{{ nomeMese(s.mese) }}</strong>
                <small>{{ quante(s.idee.length) }}</small>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.velo {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 14px;
  background: rgb(40 32 45 / 58%);
  animation: appari 0.25s;
}

.foglio {
  position: relative;
  isolation: isolate;
  width: min(960px, 100%);
  color: #4b4549;
  animation: sali 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.2);
}

.foglio::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 3px solid #4b4549;
  border-radius: 28px 20px 30px 18px / 20px 30px 18px 28px;
  background: #fffaf2;
  filter: url(#pastello);
}

.contenuto {
  max-height: calc(100dvh - 28px);
  padding: 26px 34px 32px;
  overflow-y: auto;
}

.chiudi {
  position: absolute;
  top: 10px;
  right: 14px;
  z-index: 1;
  width: 44px;
  height: 44px;
  font-size: 30px;
  line-height: 1;
}

h2 {
  font-size: 24px;
  text-align: center;
}

h2 > span {
  position: relative;
  display: inline-block;
  color: var(--emozioni);
}

.sotto {
  margin: 18px 0 24px;
  color: var(--testo-chiaro);
  text-align: center;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 26px 24px;
  list-style: none;
}

li {
  animation: sali 0.45s var(--ritardo) cubic-bezier(0.2, 0.9, 0.3, 1.2) backwards;
}

.sala {
  display: grid;
  width: 100%;
  line-height: 1.35;
  transition: transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
}

.sala:hover {
  transform: translateY(-5px) rotate(-0.8deg);
}

.stanza {
  position: relative;
  display: block;
  aspect-ratio: 1.6;
  margin-bottom: 8px;
  overflow: hidden;
  border: 3px solid #4b4549;
  border-radius: 18px 13px 20px 12px / 13px 20px 12px 18px;
  box-shadow: 0 5px 0 rgb(75 69 73 / 22%);
}

.attuale .stanza {
  outline: 4px solid #f2a7c3;
}

.muro,
.pavimento {
  position: absolute;
  inset: 0;
  background: url('/assets/sfondi/sfondo-diario.webp') left top / auto 100% repeat-x;
}

.pavimento {
  top: auto;
  height: 24.306%;
  background-image: url('/assets/sfondi/diario-pavimento.webp');
}

.opere {
  position: absolute;
  inset: 12% 6% 28%;
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  gap: 5%;
}

.stanza .scultura {
  position: absolute;
  right: 6%;
  bottom: 2%;
  width: 20%;
  height: 46%;
  object-fit: contain;
  object-position: 50% 100%;
}

.opera {
  display: block;
  flex: 0 1 28%;
}

strong::first-letter {
  text-transform: uppercase;
}

strong {
  display: block;
  font-size: 16px;
}

small {
  color: var(--testo-chiaro);
  font-size: 13.5px;
}

button:focus-visible {
  outline: 3px solid #4b4549;
  outline-offset: 4px;
  border-radius: 14px;
}

@keyframes appari {
  from {
    opacity: 0;
  }
}

@keyframes sali {
  from {
    opacity: 0;
    transform: translateY(34px);
  }
}

@media (max-width: 600px) {
  .contenuto {
    padding: 22px 18px 24px;
  }

  ul {
    grid-template-columns: 1fr 1fr;
    gap: 20px 14px;
  }

  strong {
    font-size: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .velo,
  .foglio,
  li {
    animation: none;
  }
}
</style>
