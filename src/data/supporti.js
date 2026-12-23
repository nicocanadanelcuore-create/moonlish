// Cornici e biglietti del Diario.
// "buco" è la zona della foto: sinistra, sopra, larghezza, altezza (in % della cornice).
// "cima": quanto è più basso il bordo al centro, dove si aggancia il filo
export const cornici = [
  { id: 'cornice1', nome: 'Barocca castagna', larga: 1001, alta: 1308, buco: [17.68, 14.76, 64.54, 70.41] },
  { id: 'cornice2', nome: 'Ovale blu', larga: 1481, alta: 808, buco: [6.41, 13.0, 85.62, 74.01] },
  { id: 'cornice3', nome: 'Mogano', larga: 1376, alta: 884, buco: [10.1, 16.97, 79.72, 64.14] },
  { id: 'cornice4', nome: 'Ovale in legno', larga: 909, alta: 1376, buco: [10.89, 9.3, 77.34, 81.18] },
  { id: 'cornice5', nome: 'Dorata con rosette', larga: 714, alta: 1436, buco: [16.81, 8.84, 65.97, 83.5] },
  { id: 'cornice6', nome: 'Turchese con stelle', larga: 1419, alta: 1033, buco: [8.74, 14.91, 82.17, 71.54] },
  { id: 'cornice7', nome: 'Barocca miele', larga: 994, alta: 1499, buco: [11.27, 15.28, 77.26, 77.18] },
  { id: 'cornice8', nome: 'Cobalto con lune e stelle', larga: 1210, alta: 1226, buco: [7.85, 11.09, 82.73, 81.08] },
  { id: 'cornice9', nome: 'Azzurra con smerli', larga: 1062, alta: 1365, buco: [18.74, 16.78, 61.58, 65.71] },
  { id: 'cornice10', nome: 'Quadrifogli', larga: 1071, alta: 1420, buco: [18.95, 17.25, 60.6, 64.3], cima: 13.3 },
  { id: 'cornice11', nome: 'Ovale fiorita', larga: 1075, alta: 1405, buco: [11.35, 11.39, 75.91, 77.01] },
  { id: 'cornice12', nome: 'Ovale viola', larga: 1050, alta: 1385, buco: [16.67, 16.25, 65.62, 66.64] },
]

// "testo" è la zona in cui si scrive (in %), "riga" l'altezza delle righe
// e "righe" quante ce ne stanno. Le misure seguono il disegno.
// "rigato": le righe sono disegnate e la scrittura ci si appoggia sopra.
// "bollo" è il posto del francobollo; se ruba spazio al testo, si scrive in "conBollo".
// "giorno" è dove si scrive la data. "fermo": nel disegno è già attaccato alla
// parete; altrimenti arriva lo scotch, in alto al centro o dove dice "scotch"
export const fogli = [
  { id: 'foglio1', nome: 'Foglio con puntina', larga: 997, alta: 1377, testo: [9, 12, 82, 82], riga: 7.4, righe: 14, bollo: [63, 72, 27], conBollo: { testo: [9, 12, 82, 58], righe: 10 }, fermo: true },
  { id: 'foglio2', nome: 'Biglietto rosso', larga: 1741, alta: 848, testo: [12, 15, 76, 70], riga: 4.8, righe: 7, bollo: [73, 40, 14.5], conBollo: { testo: [12, 15, 58, 70], righe: 7 } },
  { id: 'foglio3', nome: 'Nota rosa', larga: 1223, alta: 1241, testo: [11, 19, 78, 60], riga: 6.6, righe: 9, bollo: [10, 63, 21], conBollo: { testo: [11, 19, 78, 42], righe: 6 }, fermo: true },
  { id: 'foglio4', nome: 'Cartolina', larga: 1497, alta: 1007, testo: [9, 15, 40, 70], riga: 5.6, righe: 8, bollo: [79, 14.5, 12], giorno: [54, 39.5, 34, 5.5] },
  { id: 'foglio5', nome: 'Etichetta blu', larga: 1131, alta: 1161, testo: [18.6, 37, 63, 50.8], riga: 6.52, righe: 8, rigato: true, bollo: [44, 18.5, 12] },
  { id: 'foglio6', nome: 'Cartoncino con stelle', larga: 1157, alta: 861, testo: [20.5, 28.4, 64, 39.5], riga: 5.88, righe: 5, rigato: true, fermo: true },
  { id: 'foglio7', nome: 'Foglio a quadretti', larga: 1355, alta: 1038, testo: [7, 16.5, 86, 68], riga: 7.4, righe: 7, bollo: [71, 57, 15], conBollo: { testo: [7, 16.5, 62, 68], righe: 7 }, fermo: true },
  { id: 'foglio8', nome: 'Carta strappata', larga: 822, alta: 1704, testo: [11, 8.5, 78, 82], riga: 9.4, righe: 18, bollo: [60, 74, 28], conBollo: { testo: [11, 8.5, 78, 63], righe: 13 } },
  { id: 'foglio9', nome: 'Torta', larga: 1110, alta: 1382, testo: [18.5, 27.1, 61, 36.2], riga: 6.42, righe: 7, rigato: true, scotch: [19, 4] },
  { id: 'foglio10', nome: 'Busta con stelle', larga: 1133, alta: 1284, testo: [17.7, 25.2, 63.5, 29.4], riga: 6.6, righe: 5, bollo: [44.5, 8.9, 11] },
  { id: 'foglio11', nome: 'Ricevuta rosa', larga: 829, alta: 1423, testo: [15.4, 18.2, 55.8, 66.5], riga: 7.6, righe: 15, rigato: true, giorno: [59.5, 9.5, 33, 5] },
  { id: 'foglio12', nome: 'Onde e pois', larga: 1300, alta: 1151, testo: [17.7, 19.5, 64.4, 58], riga: 6.4, righe: 8, bollo: [67.5, 59.5, 14], conBollo: { testo: [17.7, 19.5, 48.5, 58], righe: 8 } },
]

const tutti = Object.fromEntries([...cornici, ...fogli].map((s) => [s.id, s]))
export const supporto = (id) => tutti[id]

export const immagine = (id) => `/assets/cornici/${id}.webp`
export const forma = (id) => `/assets/cornici/${id}-forma.png`

// Propone una cornice adatta alle proporzioni della foto: se più cornici
// vanno bene quasi uguale, ne sceglie una a caso così la parete è più varia
export function cornicePer(larga, alta) {
  const foto = larga / alta
  const distanza = (c) =>
    Math.abs(Math.log((c.buco[2] * c.larga) / (c.buco[3] * c.alta) / foto))
  const migliore = Math.min(...cornici.map(distanza))
  const adatte = cornici.filter((c) => distanza(c) < migliore + 0.2)
  return adatte[Math.floor(Math.random() * adatte.length)].id
}
