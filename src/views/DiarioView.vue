<script setup>
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import ArchivioMesi from '../components/ArchivioMesi.vue'
import GuidaDiario from '../components/GuidaDiario.vue'
import IdeaGrande from '../components/IdeaGrande.vue'
import NuovaIdea from '../components/NuovaIdea.vue'
import PareteMuseo from '../components/PareteMuseo.vue'
import { apriMuseo, eliminaIdea, ideeDelMese, statoDiario } from '../data/diario'
import { inizioMese, nomeMese, tintaMese } from '../data/mesi'
import { entra, utente } from '../data/utente'

const oggi = inizioMese(new Date())
const mese = ref(oggi)
const verso = ref('avanti')
const parete = ref(null)
const nuova = ref(false)
const aperta = shallowRef(null)

const archivio = ref(false)
const guida = ref(false)
const meseAttuale = computed(() => mese.value.getTime() === oggi.getTime())
const idee = computed(() => ideeDelMese(mese.value))

// Per appendere bisogna entrare: il + richiama il cartello con il login
const invito = ref(null)
const errore = ref('')
const attesa = ref(false)

function aggiungi() {
  if (utente.id) nuova.value = true
  else if (invito.value) {
    invito.value.querySelector('button').focus()
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      invito.value.animate(
        [{ rotate: '0deg' }, { rotate: '-3deg', scale: 1.05 }, { rotate: '3deg', scale: 1.05 }, { rotate: '0deg' }],
        { duration: 450, easing: 'ease-in-out' },
      )
    }
  }
}

async function accedi() {
  attesa.value = true
  errore.value = await entra()
  attesa.value = false
}

// Chi esce non deve lasciare aperta un'idea o un popup
watch(
  () => utente.id,
  () => {
    aperta.value = null
    nuova.value = false
    errore.value = ''
  },
)

function vai(nuovo) {
  archivio.value = false
  verso.value = nuovo > mese.value ? 'avanti' : 'indietro'
  mese.value = nuovo
}

function cambia(passo) {
  vai(new Date(mese.value.getFullYear(), mese.value.getMonth() + passo, 1))
}

function apri(idea, origine) {
  nonEliminata.value = ''
  aperta.value = { idea, origine }
}

// La nuova idea si appende nel mese di oggi e la parete la mostra subito
async function aggiunta(idea) {
  nuova.value = false
  mese.value = inizioMese(idea.data)
  await nextTick()
  parete.value?.mostra(idea.id)
}

const elimino = ref(false)
const nonEliminata = ref('')
async function elimina(idea) {
  elimino.value = true
  nonEliminata.value = ''
  try {
    await eliminaIdea(idea)
    aperta.value = null
  } catch (e) {
    console.error(e)
    nonEliminata.value = 'Non sono riuscito a eliminarla. Controlla la connessione e riprova.'
  }
  elimino.value = false
}
</script>

<template>
  <main class="diario">
    <h1 class="nascosto">Diario delle idee</h1>

    <Transition :name="verso">
      <div :key="mese.getTime()" class="sala">
        <PareteMuseo
          ref="parete"
          :idee="idee"
          :aperta="aperta?.idea.id"
          :tinta="tintaMese(mese)"
          @apri="apri"
        />

        <p v-if="utente.id && !idee.length" class="vuoto">
          <template v-if="statoDiario === 'carica'">Sto aprendo il tuo museo…</template>
          <template v-else-if="statoDiario === 'errore'">
            <strong>Non riesco ad aprire il tuo museo</strong><br />
            Controlla la connessione e
            <button class="riprova" @click="apriMuseo">riprova</button>
          </template>
          <template v-else-if="meseAttuale">
            <strong>Il tuo museo è ancora vuoto</strong><br />
            Clicca su <strong>+</strong> e appendi la prima idea del mese.<br />
            <small>È la prima volta? Clicca su <strong>?</strong> in alto</small>
          </template>
          <template v-else>In questo mese non hai appeso nulla.</template>
        </p>
      </div>
    </Transition>

    <!-- Senza login il museo è vuoto e il cartello invita a entrare -->
    <div v-if="utente.pronto && !utente.id" ref="invito" class="vuoto invito">
      <strong>Qui nasce il tuo museo delle idee</strong><br />
      Entra per appendere le tue idee e ritrovarle sempre.
      <button class="pulsante rosa" :disabled="attesa" @click="accedi">
        {{ attesa ? 'Un attimo…' : 'Entra con Google' }}
      </button>
      <small v-if="errore" class="errore" role="alert">{{ errore }}</small>
      <small v-else>È personale: gli altri non vedono le tue idee</small>
    </div>

    <button class="pulsante tondo aiuto" aria-label="Come funziona il diario" @click="guida = true">?</button>

    <div class="mese">
      <p :key="mese.getTime()" class="cartello" aria-live="polite">{{ nomeMese(mese) }}</p>
      <button class="calendario" aria-label="Archivio: scegli il mese" @click="archivio = true">
        <img src="/assets/cornici/calendario.webp" alt="" draggable="false" />
      </button>
    </div>

    <button class="pulsante tondo aggiungi" aria-label="Aggiungi un'idea" @click="aggiungi">+</button>

    <div class="frecce">
      <button class="pulsante tondo" aria-label="Mese precedente" @click="cambia(-1)">‹</button>
      <button
        class="pulsante tondo"
        :class="{ spento: meseAttuale }"
        :disabled="meseAttuale"
        aria-label="Mese successivo"
        @click="cambia(1)"
      >
        ›
      </button>
    </div>

    <IdeaGrande
      v-if="aperta"
      :idea="aperta.idea"
      :origine="aperta.origine"
      :occupato="elimino"
      :errore="nonEliminata"
      @chiudi="aperta = null"
      @elimina="elimina"
    />
    <GuidaDiario v-if="guida" @chiudi="guida = false" />
    <ArchivioMesi v-if="archivio" :mese="mese" @chiudi="archivio = false" @vai="vai" />
    <NuovaIdea v-if="nuova" @chiudi="nuova = false" @aggiunta="aggiunta" />
  </main>
</template>

<style scoped>
.diario {
  position: relative;
  isolation: isolate;
  height: max(calc(100dvh - var(--altezza-menu)), 420px);
  overflow: hidden;
  background: #6db3bd;
}

.sala {
  position: absolute;
  inset: 0;
}

/* Cambiando mese si passa nella sala accanto */
.avanti-enter-active,
.avanti-leave-active,
.indietro-enter-active,
.indietro-leave-active {
  transition: transform 0.7s cubic-bezier(0.6, 0, 0.3, 1);
}

.avanti-enter-from,
.indietro-leave-to {
  transform: translateX(100%);
}

.avanti-leave-to,
.indietro-enter-from {
  transform: translateX(-100%);
}

.vuoto {
  position: absolute;
  top: 36%;
  left: 50%;
  width: max-content;
  max-width: 90%;
  padding: 18px 30px;
  translate: -50% -50%;
  isolation: isolate;
  color: #4b4549;
  font-size: 17px;
  text-align: center;
  pointer-events: none;
}

.riprova {
  color: var(--personaggi);
  font-weight: 700;
  text-decoration: underline;
  pointer-events: auto;
}

.invito {
  display: grid;
  justify-items: center;
  width: min(430px, calc(100% - 28px));
  max-width: none;
  padding: 24px 30px 20px;
  pointer-events: auto;
}

.invito br {
  display: none;
}

.invito strong {
  margin-bottom: 4px;
  font-size: 19px;
  text-wrap: balance;
  line-height: 1.3;
}

.invito .pulsante {
  margin: 20px 0 18px;
  padding: 14px 44px;
  font-size: 15px;
}

.invito .pulsante::before {
  background-position: left 15px center, right 15px center, 0 0, 0 0, 0 0, 0 0;
  background-size: 16px, 16px, auto, auto, auto, auto;
}

.invito .errore {
  color: #b02a2a;
  font-weight: 600;
}

.vuoto::before,
.cartello::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border: 3px solid #4b4549;
  border-radius: 20px 14px 22px 13px / 14px 22px 13px 20px;
  background: #fffaf2;
  filter: url(#pastello);
}

/* Il mese e, accanto, il calendario che apre l'archivio */
.mese {
  position: absolute;
  bottom: 2.4%;
  left: 26px;
  display: flex;
  align-items: flex-end;
  gap: 14px;
}

/* Cartello del mese: a ogni cambio si gira */
.cartello {
  position: relative;
  isolation: isolate;
  padding: 10px 24px;
  color: #4b4549;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.25;
  text-align: left;
  animation: gira-cartello 0.6s cubic-bezier(0.3, 1.4, 0.5, 1);
}

@keyframes gira-cartello {
  from {
    transform: perspective(500px) rotateX(-90deg);
  }
}

.cartello::first-letter {
  text-transform: uppercase;
}

.calendario {
  position: relative;
  isolation: isolate;
  width: 100px;
  transform-origin: 50% 100%;
  transition: transform 0.35s cubic-bezier(0.3, 1.7, 0.5, 1);
}

.calendario img {
  position: relative;
  display: block;
  width: 100%;
}

/* L'ombra sul pavimento: scura sotto la base, più morbida verso destra */
.calendario::before,
.calendario::after {
  content: '';
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  background: #0d0402;
}

.calendario::before {
  inset: 78% -6% -9% -3%;
  opacity: 0.85;
  filter: blur(3px);
  transform: rotate(4deg);
}

.calendario::after {
  inset: 66% -36% -7% 30%;
  opacity: 0.55;
  filter: blur(6px);
}

.calendario:hover {
  transform: scale(1.09) rotate(-3deg);
}

.calendario:active {
  transform: scale(0.97);
}

.calendario:focus-visible {
  outline: 3px solid #fffaf2;
  outline-offset: 2px;
  border-radius: 12px;
}

.pulsante.tondo {
  width: 52px;
  height: 52px;
  font-size: 26px;
}

.pulsante.aiuto {
  position: absolute;
  top: 18px;
  right: 26px;
}

.pulsante.aggiungi {
  --colore: #fae1ea;
  --scuro: #e9a9c3;

  position: absolute;
  bottom: 2.6%;
  left: calc(50% - 60px);
  width: 120px;
  height: 120px;
  font-size: 72px;
  font-weight: 600;
  animation: invita 6s 2s ease-in-out infinite;
}

/* Ogni tanto il + si fa notare */
@keyframes invita {
  0%,
  84%,
  100% {
    transform: none;
  }

  88% {
    transform: scale(1.07) rotate(-7deg);
  }

  92% {
    transform: scale(1.07) rotate(6deg);
  }

  96% {
    transform: scale(1.03) rotate(-3deg);
  }
}

.pulsante.aggiungi:hover {
  animation: none;
  transform: scale(1.08) rotate(90deg);
  transition: transform 0.45s cubic-bezier(0.3, 1.5, 0.5, 1);
}

.frecce {
  position: absolute;
  right: 26px;
  bottom: 2.6%;
  display: flex;
  gap: 14px;
}

.spento {
  opacity: 0.5;
  pointer-events: none;
}

.nascosto {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* Dove c'è poco posto il mese sta sopra il calendario */
@media (max-width: 850px) {
  .mese {
    left: 14px;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .cartello {
    padding: 6px 12px 7px;
    font-size: 13px;
  }

  .calendario {
    width: 84px;
  }
}

@media (max-width: 600px) {
  /* Sul telefono il mese sta in alto a sinistra, il calendario resta in basso */
  .mese {
    display: contents;
  }

  .cartello {
    position: absolute;
    top: 14px;
    left: 14px;
    padding: 8px 15px 9px;
    font-size: 15px;
  }

  .calendario {
    position: absolute;
    bottom: 2.4%;
    left: 14px;
  }

  .pulsante.aiuto {
    top: 12px;
    right: 12px;
  }

  .pulsante.tondo {
    width: 42px;
    height: 42px;
  }

  .pulsante.aggiungi {
    left: calc(50% - 44px);
    width: 88px;
    height: 88px;
    font-size: 52px;
  }

  .frecce {
    right: 12px;
    gap: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cartello,
  .pulsante.aggiungi {
    animation: none;
  }

  .sala {
    transition: none !important;
  }
}

@media (max-width: 380px) {
  .calendario {
    left: 8px;
    width: 76px;
  }
}
</style>
