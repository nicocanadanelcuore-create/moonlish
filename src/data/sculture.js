// Le sculture che si possono mettere sul pavimento del museo, una al mese.
// Il nome del file è l'id: public/assets/sculture/scultura1.webp
// "base" dice dove poggia, in % della larghezza [inizio, larghezza]: serve per l'ombra
export const sculture = [
  { id: 'scultura1', nome: 'Abbraccio alla stella', larga: 604, alta: 722, base: [18, 60] },
  { id: 'scultura2', nome: 'Lama con l’orecchino di perla', larga: 464, alta: 791, base: [1, 94] },
  { id: 'scultura3', nome: 'Coniglio Cupido', larga: 576, alta: 802, base: [15, 64] },
  { id: 'scultura4', nome: 'Topo negli stivali', larga: 336, alta: 738, base: [9, 90] },
  { id: 'scultura5', nome: 'La bacchetta pesante', larga: 383, alta: 804, base: [0, 65] },
  { id: 'scultura6', nome: 'Sirena d’ossa', larga: 400, alta: 890, base: [4, 96] },
  { id: 'scultura7', nome: 'Cavallo di cristallo', larga: 580, alta: 731, base: [14, 72] },
  { id: 'scultura8', nome: 'Camaleonte attorcigliato', larga: 382, alta: 753, base: [1, 95] },
  { id: 'scultura9', nome: 'Fenicottero fossile', larga: 534, alta: 782, base: [0, 99] },
  { id: 'scultura10', nome: 'Lumaca in volo', larga: 493, alta: 752, base: [36, 32] },
  { id: 'scultura11', nome: 'La Fochessa', larga: 426, alta: 864, base: [10, 85] },
  { id: 'scultura12', nome: 'Torre di animali', larga: 342, alta: 844, base: [1, 92] },
]

export const immagineScultura = (id) => `/assets/sculture/${id}.webp`
export const datiScultura = (id) => sculture.find((s) => s.id === id)
