// La tinta del muro in ogni mese, da gennaio a dicembre (gradi di rotazione del colore)
const TINTE = [28, 125, -52, -88, 150, -140, -14, 178, -118, -160, 75, 0]

export const tintaMese = (data) => {
  const gradi = TINTE[data.getMonth()]
  return `hue-rotate(${gradi}deg) saturate(${gradi === -140 ? 1.4 : 1.08})`
}

export const nomeMese = (data) =>
  data.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })

export const inizioMese = (data) => new Date(data.getFullYear(), data.getMonth(), 1)
