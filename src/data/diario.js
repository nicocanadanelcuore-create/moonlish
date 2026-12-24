import { Bytes, collection, doc, getDoc, onSnapshot, orderBy, query, runTransaction } from 'firebase/firestore'
import { computed, reactive, watch } from 'vue'
import { db } from '../firebase/database'
import { inizioMese } from './mesi'
import { supporto } from './supporti'
import { utente } from './utente'

// Dove stanno le cose nel database, per ogni persona:
//   utenti/<persona>/idee     testo, cornice, stile e data
//   utenti/<persona>/piccole  la foto leggera che si vede sulla parete
//   utenti/<persona>/grandi   la foto grande, caricata solo quando la si apre
//   utenti/<persona>/sculture la scultura scelta per ogni mese, per esempio "2026-12"
const cartella = (nome) => collection(db, 'utenti', utente.id, nome)
const documento = (nome, id) => doc(db, 'utenti', utente.id, nome, id)

// "stato": fuori, carica, pronto, errore
const diario = reactive({ idee: [], sculture: {}, stato: 'fuori' })
export const statoDiario = computed(() => diario.stato)

// Resta in ascolto del museo di chi è entrato. Quando esce, si svuota tutto
let ascolti = []
export function apriMuseo() {
  ascolti.forEach((smetti) => smetti())
  ascolti = []
  diario.idee.forEach(liberaFoto)
  diario.idee = []
  diario.sculture = {}
  diario.stato = utente.id ? 'carica' : 'fuori'
  if (!utente.id) return

  const ascoltaIdee = onSnapshot(
    query(cartella('idee'), orderBy('data', 'desc')),
    { includeMetadataChanges: true },
    (risposta) => {
      // Senza connessione arriva un elenco vuoto che non è quello vero
      if (risposta.metadata.fromCache && risposta.empty) {
        if (!diario.idee.length) diario.stato = 'errore'
        return
      }
      const gia = new Map(diario.idee.map((i) => [i.id, i]))
      diario.idee = risposta.docs
        .map((d) => gia.get(d.id) ?? { ...d.data(), id: d.id, data: d.data().data.toDate() })
        .filter((i) => supporto(i.supporto))
      diario.stato = 'pronto'
    },
    (e) => {
      console.error(e)
      diario.stato = 'errore'
    },
  )

  // Se le sculture non arrivano il museo si apre lo stesso
  const ascoltaSculture = onSnapshot(
    cartella('sculture'),
    (risposta) => {
      diario.sculture = Object.fromEntries(risposta.docs.map((d) => [d.id, d.data().scultura]))
    },
    (e) => console.error(e),
  )
  ascolti = [ascoltaIdee, ascoltaSculture]
}
watch(() => utente.id, apriMuseo, { immediate: true, flush: 'sync' })

const stessoMese = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

export const ideeDelMese = (mese) =>
  diario.idee.filter((i) => stessoMese(i.data, mese)).sort((a, b) => b.data - a.data)

// Una scultura al mese: metterne un'altra sostituisce quella di prima
const chiaveMese = (mese) => `${mese.getFullYear()}-${String(mese.getMonth() + 1).padStart(2, '0')}`

export const sculturaDelMese = (mese) => diario.sculture[chiaveMese(mese)] ?? null

export async function mettiScultura(mese, id) {
  const chiave = chiaveMese(mese)
  const persona = utente.id
  await runTransaction(db, async (salva) => {
    if (id) salva.set(documento('sculture', chiave), { scultura: id })
    else salva.delete(documento('sculture', chiave))
  })
  if (utente.id !== persona) return
  if (id) diario.sculture[chiave] = id
  else delete diario.sculture[chiave]
}

// I mesi con almeno un'idea o la scultura, dal più recente: servono all'archivio
export function mesiConIdee() {
  const mesi = new Map()
  for (const chiave of Object.keys(diario.sculture)) {
    const [anno, numero] = chiave.split('-').map(Number)
    const mese = new Date(anno, numero - 1, 1)
    mesi.set(mese.getTime(), { mese, idee: [] })
  }
  for (const idea of [...diario.idee].sort((a, b) => b.data - a.data)) {
    const mese = inizioMese(idea.data)
    if (!mesi.has(mese.getTime())) mesi.set(mese.getTime(), { mese, idee: [] })
    mesi.get(mese.getTime()).idee.push(idea)
  }
  return [...mesi.values()].sort((a, b) => b.mese - a.mese)
}

// Idea e foto si salvano insieme: o riesce tutto, o niente
export async function aggiungiIdea({ immagine, blob, ...idea }) {
  const id = doc(cartella('idee')).id
  const persona = utente.id
  const data = new Date()
  const dati = JSON.parse(JSON.stringify({ ...idea, foto: !!blob }))
  const piccola = blob && (await inByte(await rimpicciolisci(blob)))
  const grande = blob && (await inByte(blob))

  await runTransaction(db, async (salva) => {
    salva.set(documento('idee', id), { ...dati, data })
    if (blob) {
      salva.set(documento('piccole', id), { foto: piccola })
      salva.set(documento('grandi', id), { foto: grande })
    }
  })

  const nuova = { ...dati, id, data, immagine, grande: immagine }
  if (utente.id !== persona) return nuova
  // Se il database l'ha già mandata indietro, le diamo solo la foto
  const arrivata = diario.idee.find((i) => i.id === id)
  if (arrivata) Object.assign(arrivata, { immagine, grande: immagine })
  else diario.idee.push(nuova)
  return nuova
}

export async function eliminaIdea(idea) {
  await runTransaction(db, async (salva) => {
    salva.delete(documento('idee', idea.id))
    if (idea.foto) {
      salva.delete(documento('piccole', idea.id))
      salva.delete(documento('grandi', idea.id))
    }
  })
  diario.idee = diario.idee.filter((i) => i.id !== idea.id)
  liberaFoto(idea)
}

// Le foto si scaricano solo quando servono, e una volta sola
const inArrivo = new Set()
async function scarica(idea, nome, campo) {
  const chiave = `${nome}/${idea.id}`
  if (!idea.id || !idea.foto || idea[campo] || inArrivo.has(chiave)) return
  inArrivo.add(chiave)
  const persona = utente.id
  try {
    const risposta = await getDoc(documento(nome, idea.id))
    if (risposta.exists() && utente.id === persona) {
      idea[campo] = URL.createObjectURL(
        new Blob([risposta.data().foto.toUint8Array()], { type: 'image/jpeg' }),
      )
    }
  } catch (e) {
    console.error(e)
  }
  inArrivo.delete(chiave)
}
export const caricaPiccola = (idea) => scarica(idea, 'piccole', 'immagine')
export const caricaGrande = (idea) => scarica(idea, 'grandi', 'grande')

function liberaFoto(idea) {
  for (const url of new Set([idea.immagine, idea.grande])) if (url) URL.revokeObjectURL(url)
}

const inByte = async (blob) => Bytes.fromUint8Array(new Uint8Array(await blob.arrayBuffer()))

const inJpeg = (tela, qualita) => new Promise((fatto) => tela.toBlob(fatto, 'image/jpeg', qualita))

function disegna(bitmap, scala) {
  const tela = document.createElement('canvas')
  tela.width = Math.max(1, Math.round(bitmap.width * scala))
  tela.height = Math.max(1, Math.round(bitmap.height * scala))
  const ctx = tela.getContext('2d')
  // I disegni trasparenti vanno su carta chiara, non su nero
  ctx.fillStyle = '#fffaf2'
  ctx.fillRect(0, 0, tela.width, tela.height)
  ctx.drawImage(bitmap, 0, 0, tela.width, tela.height)
  return tela
}

// La versione leggera per la parete
async function rimpicciolisci(blob) {
  const bitmap = await createImageBitmap(blob)
  const { width, height } = bitmap
  const scala = Math.min(1, 560 / Math.min(width, height), 1100 / Math.max(width, height))
  const tela = disegna(bitmap, scala)
  bitmap.close()
  return inJpeg(tela, 0.8)
}

// Prepara la foto grande. Un documento del database può pesare al massimo
// 1 MB: se serve, si abbassa un po' la qualità e poi la grandezza
const PESO_MASSIMO = 900_000
export async function preparaFoto(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  let lato = 1600
  let tela, blob
  do {
    tela = disegna(bitmap, Math.min(1, lato / Math.max(bitmap.width, bitmap.height)))
    for (const qualita of [0.86, 0.76, 0.64]) {
      blob = await inJpeg(tela, qualita)
      if (blob.size <= PESO_MASSIMO) break
    }
    lato *= 0.75
  } while (blob.size > PESO_MASSIMO)
  bitmap.close()
  return { blob, url: URL.createObjectURL(blob), larga: tela.width, alta: tela.height }
}
