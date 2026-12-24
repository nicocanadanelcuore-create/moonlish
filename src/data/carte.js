// I 4 mazzi, nell'ordine in cui le carte vanno messe sul tavolo.
// "file" è l'inizio del nome delle immagini: personaggio1.webp, personaggioretro.webp…
// I titoli seguono i numeri dei file: il primo è la carta 1, l'ultimo la 22.
export const mazzi = [
  {
    id: 'personaggi',
    titolo: 'Personaggi',
    file: 'personaggio',
    bordo: '#3e82d1', // colore del bordo del retro
    carte: [
      'Fantascientifico', 'Creatura', 'Animale', 'Donna', 'Anziano', 'Uomo',
      'Famoso', 'Bambino', "Opera d'arte", 'Casalingo', 'Astratto', 'Paura',
      'Buono', 'Cattivo', 'Pianta', 'Giocattolo', 'Eroe', 'Mostro',
      'Ombra', 'Cosa vedi?', 'Tu', 'Food',
    ],
  },
  {
    id: 'emozioni',
    titolo: 'Emozioni',
    file: 'emozione',
    bordo: '#2c94a5', // colore del bordo del retro
    carte: [
      'Imbarazzo', 'Confusione', 'Gelosia', 'Solitudine', 'Amore', 'Desiderio',
      'Allegria', 'Ansia', 'Leggerezza', 'Disgusto', 'Ribellione', 'Speranza',
      'Coraggio', 'Follia', 'Cattiveria', 'Tristezza', 'Affetto', 'Terrore',
      'Rabbia', 'Noia', 'Nostalgia', 'Meraviglia',
    ],
  },
  {
    id: 'ambienti',
    titolo: 'Ambienti',
    file: 'luogo',
    bordo: '#8e5eb6', // colore del bordo del retro
    carte: [
      'Sommerso', 'Naturale', 'Spaziale', 'Segreto', 'Fluttuante', 'Goloso',
      'Senza tempo', 'Monocromo', 'Utopico', 'Magico', 'Pubblico', 'Ludico',
      'Selvaggio', 'Virtuale', 'Miniatura', 'Onirico', 'Arido', 'Fragile',
      'Labirintico', 'Impossibile', 'Capovolto', 'Abbandonato',
    ],
  },
  {
    id: 'eventi',
    titolo: 'Eventi',
    file: 'evento',
    bordo: '#fe5023', // colore del bordo del retro
    carte: [
      'Viaggio nel tempo', 'Ciak!', 'Conflitto', 'Prova', 'Opposto', 'Scelta',
      'Contagio', 'Scoperta', 'Ciurma', "Pesca un'altra", 'Mistero', 'Fuga',
      'Metamorfosi', 'Prima lettera', 'Anomalia', 'Scomparsa', 'A bordo!', 'Compagno magico',
      'Duplicazione', 'Fusione', 'Intruso', 'Luogo famigliare',
    ],
  },
]

// Quanto ci mette ogni mazzo a mescolarsi, in millisecondi
export const DURATA_MESCOLA = 1050

export const immagineRetro = (mazzo) => `/assets/carte/${mazzo.file}retro.webp`

// Crea le 22 carte di un mazzo
export function creaCarte(mazzo, priorita) {
  return mazzo.carte.map((titolo, i) => ({
    id: `${mazzo.file}${i + 1}`,
    mazzo: mazzo.id,
    priorita,
    titolo,
    immagine: `/assets/carte/${mazzo.file}${i + 1}.webp`,
  }))
}
