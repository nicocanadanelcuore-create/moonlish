import { reactive } from 'vue'
import { inizioMese } from './mesi'

// Le idee del diario. Per ora vivono solo finché la pagina è aperta:
// quando colleghiamo Firebase cambia soltanto questo file.
const diario = reactive({ idee: [] })

const stessoMese = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()

export const ideeDelMese = (mese) =>
  diario.idee.filter((i) => stessoMese(i.data, mese)).sort((a, b) => b.data - a.data)

// I mesi che hanno almeno un'idea, dal più recente: servono all'archivio
export function mesiConIdee() {
  const mesi = new Map()
  for (const idea of [...diario.idee].sort((a, b) => b.data - a.data)) {
    const mese = inizioMese(idea.data)
    if (!mesi.has(mese.getTime())) mesi.set(mese.getTime(), { mese, idee: [] })
    mesi.get(mese.getTime()).idee.push(idea)
  }
  return [...mesi.values()]
}

export async function aggiungiIdea(idea) {
  const nuova = { data: new Date(), ...idea, id: crypto.randomUUID() }
  diario.idee.push(nuova)
  return nuova
}

export async function eliminaIdea(id) {
  diario.idee = diario.idee.filter((i) => i.id !== id)
}

// Rimpicciolisce la foto prima di salvarla: carica più in fretta e occupa meno
export async function preparaFoto(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scala = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(bitmap.width * scala)
  tela.height = Math.round(bitmap.height * scala)
  const ctx = tela.getContext('2d')
  // I disegni trasparenti vanno su carta chiara, non su nero
  ctx.fillStyle = '#fffaf2'
  ctx.fillRect(0, 0, tela.width, tela.height)
  ctx.drawImage(bitmap, 0, 0, tela.width, tela.height)
  bitmap.close()
  const blob = await new Promise((fatto) => tela.toBlob(fatto, 'image/jpeg', 0.86))
  return { blob, url: URL.createObjectURL(blob), larga: tela.width, alta: tela.height }
}
