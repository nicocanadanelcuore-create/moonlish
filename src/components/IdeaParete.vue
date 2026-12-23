<script setup>
import { computed, onMounted } from 'vue'
import { caricaPiccola } from '../data/diario'
import { scritture } from '../data/stile'
import { forma, immagine, supporto } from '../data/supporti'
import FrancoBollo from './FrancoBollo.vue'
import SegnoMano from './SegnoMano.vue'

const props = defineProps({
  idea: { type: Object, required: true },
  // In grande il testo si legge tutto, scorrendo se è lungo
  intera: { type: Boolean, default: false },
})

// La foto arriva dal database la prima volta che l'idea si vede
onMounted(() => caricaPiccola(props.idea))

const s = computed(() => supporto(props.idea.supporto))
const stile = computed(() => props.idea.stile ?? {})
const scrittura = computed(() => scritture[stile.value.scrittura] ?? scritture.stampatello)
const titolo = computed(() => (props.idea.titolo ? 1 : 0))

// Il testo ci sta, se la scrittura è grande k volte? Conta le righe che
// servono e controlla che la parola più lunga non venga spezzata
function ciSta(zona, righe, k) {
  const carattere = s.value.riga * 0.88 * k * scrittura.value.misura
  const perRiga = (zona[2] / (carattere * scrittura.value.passo)) * 0.92
  const testo = props.idea.testo || ''
  if (k > 1 && testo.split(/\s+/).some((p) => p.length > perRiga)) return false
  let servono = titolo.value
  for (const riga of testo.split('\n')) {
    let posto = 0
    for (const parola of riga.split(' ')) {
      if (posto >= parola.length) posto -= parola.length + 1
      else {
        servono += Math.max(1, Math.ceil(parola.length / perRiga))
        posto = perRiga - (parola.length % perRiga) - 1
      }
    }
    if (!riga) servono++
  }
  return servono <= Math.floor(righe / k)
}

// Con il francobollo il testo usa la zona più piccola
const scritto = computed(() => {
  const { testo, righe, conBollo, rigato, bollo: posto } = s.value
  if (!testo) return null
  const bollo = !!posto && !!stile.value.francobollo
  const zona = (bollo && conBollo?.testo) || testo
  const quante = (bollo && conBollo?.righe) || righe
  // Più il testo è corto, più la scrittura è grande (sui fogli a righe segue le righe)
  const k = (rigato ? [] : [2, 1.7, 1.45, 1.2]).find((n) => ciSta(zona, quante, n)) ?? 1

  // Un titolo lungo si rimpicciolisce per stare su una riga
  const carattere = s.value.riga * 0.88 * k * scrittura.value.misura * 1.1
  const lungo = (props.idea.titolo || '').length * scrittura.value.passo * 1.12 * carattere
  return { bollo, zona, k, righe: Math.floor(quante / k) - titolo.value, stretto: Math.min(1, zona[2] / (lungo || 1)) }
})

// La data scritta sulle righe della cartolina
const giorno = computed(() => {
  const d = new Date(props.idea.data)
  return [d.toLocaleDateString('it-IT', { day: 'numeric', month: 'long' }), d.getFullYear()]
})

// Posizione in percentuale: vale a qualsiasi grandezza
const zona = ([sinistra, sopra, larga, alta]) => ({
  left: `${sinistra}%`,
  top: `${sopra}%`,
  width: `${larga}%`,
  height: `${alta}%`,
})
</script>

<template>
  <div class="idea" :style="{ aspectRatio: `${s.larga} / ${s.alta}` }">
    <!-- Le cornici pendono da un chiodo: il filo continua dietro la cornice,
         così la tocca sempre, qualunque forma abbia il bordo -->
    <svg v-if="s.buco" class="chiodo" :style="{ top: `${(s.cima ?? 0) - 8}cqw` }" viewBox="0 0 100 60" aria-hidden="true">
      <path class="ombra-filo" d="M18 60 50 6 82 60" />
      <path class="filo" d="M18 60 50 6 82 60" />
      <ellipse class="ombra-chiodo" cx="52.5" cy="10" rx="6" ry="5.5" />
      <circle cx="50" cy="6" r="5" />
      <circle class="luce" cx="48.4" cy="4.4" r="1.4" />
    </svg>

    <!-- L'ombra ha la stessa forma del disegno -->
    <img class="strato ombra" :src="immagine(s.id)" alt="" draggable="false" />

    <template v-if="s.buco">
      <!-- La foto prende la forma del buco e sta dietro la cornice -->
      <div
        class="foto"
        :style="{ ...zona(s.buco), maskImage: `url(${forma(s.id)})`, webkitMaskImage: `url(${forma(s.id)})` }"
      >
        <img
          v-if="idea.immagine"
          :src="(intera && idea.grande) || idea.immagine"
          :alt="idea.titolo || 'Immagine del diario'"
          :style="{ objectPosition: `${idea.fuoco?.x ?? 50}% ${idea.fuoco?.y ?? 50}%` }"
          draggable="false"
        />
      </div>
      <img class="strato" :src="immagine(s.id)" alt="" draggable="false" />
    </template>

    <template v-else>
      <img class="strato" :src="immagine(s.id)" alt="" draggable="false" />

      <!-- Se nel disegno non c'è già qualcosa che lo tiene su, arriva lo scotch -->
      <span
        v-if="!s.fermo"
        class="scotch"
        :class="{ righe: stile.scotch?.righe }"
        :style="{
          '--colore': stile.scotch?.colore ?? '#f6b8d0',
          rotate: `${stile.scotch?.gira ?? -4}deg`,
          ...(s.scotch && { left: `${s.scotch[0]}%`, top: `${s.scotch[1]}%` }),
        }"
      ></span>

      <FrancoBollo
        v-if="scritto.bollo"
        :carta="stile.francobollo.carta"
        :data="idea.data"
        :style="{
          left: `${s.bollo[0]}%`,
          top: `${s.bollo[1]}%`,
          width: `${s.bollo[2]}%`,
          rotate: `${stile.francobollo.gira}deg`,
        }"
      />

      <p
        v-if="s.giorno"
        class="giorno"
        :style="{
          left: `${s.giorno[0]}%`,
          top: `${s.giorno[1]}%`,
          width: `${s.giorno[2]}%`,
          '--riga': `${s.giorno[3]}cqw`,
          '--misura': scrittura.misura,
          fontFamily: `'${scrittura.famiglia}', cursive`,
        }"
      >
        <span v-for="r in giorno" :key="r">{{ r }}</span>
      </p>

      <div
        class="testo"
        :class="{
          rigato: s.rigato,
          centrato: stile.centrato,
          intera,
        }"
        :style="{
          ...zona(scritto.zona),
          '--riga': `${s.riga * scritto.k}cqw`,
          '--righe': scritto.righe,
          '--misura': scrittura.misura,
          '--titolo': `${(intera ? 1 : scritto.stretto) * 1.1}em`,
          '--tinta': `var(--${stile.inchiostro ?? 'emozioni'})`,
          fontFamily: `'${scrittura.famiglia}', cursive`,
          rotate: `${stile.storto ?? 0}deg`,
        }"
      >
        <strong v-if="idea.titolo">
          <span>{{ idea.titolo }}<SegnoMano v-if="stile.segno && !s.rigato" :tipo="stile.segno" :ritardo="0.9" /></span>
        </strong>
        <p>{{ idea.testo }}</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.idea {
  position: relative;
  container-type: inline-size;
  width: 100%;
}

.strato {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.ombra {
  filter: brightness(0) blur(5px);
  opacity: 0.34;
  translate: 5px 9px;
}

.chiodo {
  position: absolute;
  left: 33%;
  width: 34%;
  overflow: visible;
}

.filo,
.ombra-filo {
  fill: none;
  stroke: #4b3a33;
  stroke-width: 2.2;
  stroke-linejoin: round;
}

.ombra-filo {
  stroke: rgb(20 30 40 / 30%);
  translate: 2px 3px;
}

.chiodo circle {
  fill: #d9a441;
  stroke: #2b272a;
  stroke-width: 1.8;
}

.chiodo .luce {
  fill: #fff3cf;
  stroke: none;
}

.ombra-chiodo {
  fill: rgb(20 30 40 / 38%);
}

/* Nastro adesivo colorato con le punte strappate */
.scotch {
  position: absolute;
  top: -3.2cqw;
  left: 40%;
  width: 21%;
  height: 6.6cqw;
  background: linear-gradient(rgb(255 255 255 / 28%), transparent 35% 70%, rgb(60 40 50 / 9%)), var(--colore);
  opacity: 0.88;
  clip-path: polygon(
    0 0, 100% 0, 97% 18%, 100% 34%, 97% 50%, 100% 67%, 97% 84%, 100% 100%,
    0 100%, 3% 84%, 0 67%, 3% 50%, 0 34%, 3% 18%
  );
}

.scotch.righe {
  background:
    repeating-linear-gradient(115deg, transparent 0 1.3cqw, rgb(255 255 255 / 55%) 1.3cqw 2.2cqw),
    var(--colore);
}

.foto {
  position: absolute;
  overflow: hidden;
  background: #fff8ee;
  mask-size: 100% 100%;
}

.foto img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: appare 0.4s;
}

@keyframes appare {
  from {
    opacity: 0;
  }
}

.testo {
  position: absolute;
  overflow: hidden;
  color: #4b4549;
  font-size: calc(var(--riga) * 0.88 * var(--misura));
  line-height: var(--riga);
  font-weight: 500;
  overflow-wrap: anywhere;
}

.centrato {
  text-align: center;
}

.giorno {
  position: absolute;
  color: #6b5a58;
  font-size: calc(var(--riga) * 0.88 * var(--misura));
  line-height: var(--riga);
}

.giorno span {
  display: block;
  white-space: nowrap;
}

.testo strong {
  display: block;
  color: var(--tinta);
  font-size: var(--titolo);
  font-weight: 500;
  line-height: var(--riga);
  white-space: nowrap;
}

.testo strong > span {
  position: relative;
  display: inline-block;
  max-width: 100%;
}

.testo strong :deep(svg) {
  bottom: 0;
  height: 0.13em;
  stroke-width: clamp(1px, 0.55cqw, 3px);
  opacity: 0.7;
}

.testo:not(.rigato) strong {
  margin-bottom: calc(var(--riga) * 0.14);
}

.testo p {
  display: -webkit-box;
  overflow: hidden;
  white-space: pre-line;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--righe);
  line-clamp: var(--righe);
}

.intera {
  overflow-y: auto;
  user-select: text;
}

.intera strong {
  white-space: normal;
}

.intera p {
  display: block;
}
</style>
