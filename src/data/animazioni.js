// Vero se sul dispositivo è attiva l'opzione "Riduci movimento"
export const pocoMovimento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Anima un elemento e aspetta che abbia finito
export async function anima(elemento, passi, opzioni) {
  if (!elemento || pocoMovimento()) return
  try {
    await elemento.animate(passi, { fill: 'backwards', ...opzioni }).finished
  } catch {
    // Animazione interrotta: va bene così
  }
}

// Spostamento e scala per far partire "arrivo" dal posto di "partenza"
export function differenza(partenza, arrivo) {
  return {
    x: partenza.left + partenza.width / 2 - (arrivo.left + arrivo.width / 2),
    y: partenza.top + partenza.height / 2 - (arrivo.top + arrivo.height / 2),
    scala: partenza.width / arrivo.width,
  }
}
