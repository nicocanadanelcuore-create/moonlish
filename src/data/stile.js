import { mazzi } from './carte'
import { supporto } from './supporti'

// Le scritture dei biglietti: "misura" ne pareggia la grandezza,
// "passo" è la larghezza media di una lettera
export const scritture = {
  stampatello: { famiglia: 'Patrick Hand', misura: 1, passo: 0.41 },
  penna: { famiglia: 'Caveat', misura: 1.2, passo: 0.36 },
  corsivo: { famiglia: 'Dancing Script', misura: 1.06, passo: 0.42 },
  tonda: { famiglia: 'Indie Flower', misura: 0.95, passo: 0.46 },
  pennarello: { famiglia: 'Gochi Hand', misura: 1.02, passo: 0.42 },
  macchina: { famiglia: 'Special Elite', misura: 0.82, passo: 0.585 },
  fiaba: { famiglia: 'Henny Penny', misura: 0.92, passo: 0.48 },
  graffio: { famiglia: 'Rock Salt', misura: 0.62, passo: 0.665 },
}

const scegli = (elenco) => elenco[Math.floor(Math.random() * elenco.length)]
const tra = (min, max) => Math.round((min + Math.random() * (max - min)) * 10) / 10

const SCOTCH = ['#f6b8d0', '#a9cdf5', '#ffe08a', '#c4dd93', '#f8bd9c']
const INCHIOSTRI = ['personaggi', 'emozioni', 'ambienti', 'eventi']

function cartaACaso() {
  const mazzo = scegli(mazzi)
  return `${mazzo.file}${1 + Math.floor(Math.random() * 22)}`
}

// Un aspetto sempre diverso per ogni idea. Si salva con lei, così resta uguale
export function stileCasuale(idSupporto, scrittura, bollo = true) {
  const s = supporto(idSupporto)
  const comune = {
    gira: tra(s.buco ? -2.2 : -6, s.buco ? 2.2 : 6),
    scotch: { colore: scegli(SCOTCH), gira: tra(-9, 9), righe: Math.random() < 0.5 },
  }
  if (s.buco) return comune
  return {
    ...comune,
    scrittura: scrittura || scegli(Object.keys(scritture)),
    inchiostro: scegli(INCHIOSTRI),
    segno: scegli(['linea', 'onda', 'doppia', null]),
    // Sui fogli a righe si segue la riga, sugli altri si scrive un po' storto
    storto: s.rigato || s.giorno ? 0 : tra(-3, 3),
    centrato: !s.rigato && !s.giorno && Math.random() < 0.3,
    francobollo: bollo && s.bollo ? { carta: cartaACaso(), gira: tra(-9, 9) } : null,
  }
}
