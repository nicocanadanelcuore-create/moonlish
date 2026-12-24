import { computed, reactive } from 'vue'
import { creaCarte, mazzi } from './carte'

// La partita vive qui: se vai nel Diario e torni, il tavolo resta com'era
const partita = reactive({
  mazzi: {}, // carte ancora coperte, per ogni mazzo
  pescate: [], // carte sul tavolo, in ordine di pesca
  mescolate: 0, // aumenta ogni volta che si mescola: fa partire l'animazione
})

// Mescola una copia dell'elenco (metodo Fisher-Yates)
function mescola(carte) {
  const copia = [...carte]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

// Carica in anticipo la prossima carta, così appare subito
function precarica(idMazzo) {
  const prossima = partita.mazzi[idMazzo].at(-1)
  if (prossima) new Image().src = prossima.immagine
}

// Cambia davvero l'ordine delle carte rimaste nei mazzi
export function mescolaMazzi() {
  for (const { id } of mazzi) {
    partita.mazzi[id] = mescola(partita.mazzi[id])
    precarica(id)
  }
  partita.mescolate++
}

export function ricomincia() {
  // Le carte tornano nei mazzi in ordine casuale, senza l'animazione di Mescola
  partita.pescate = []
  mazzi.forEach((mazzo, i) => {
    partita.mazzi[mazzo.id] = mescola(creaCarte(mazzo, i))
    precarica(mazzo.id)
  })
}

export function pesca(idMazzo) {
  const carta = partita.mazzi[idMazzo].pop()
  if (!carta) return
  partita.pescate.push(carta)
  precarica(idMazzo)
}

export const mescolate = computed(() => partita.mescolate)

export const rimaste = (idMazzo) => partita.mazzi[idMazzo].length

// Personaggi, Emozioni, Ambienti, Eventi; nello stesso mazzo vale l'ordine di pesca
export const carteSulTavolo = computed(() =>
  [...partita.pescate].sort((a, b) => a.priorita - b.priorita),
)

ricomincia()
