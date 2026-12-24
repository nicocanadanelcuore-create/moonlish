// Trasforma i PNG di carte, contorni, logo e sfondi in WebP, molto più leggeri.
// I PNG originali non si perdono: finiscono in una cartella accanto al progetto.
import { existsSync } from 'node:fs'
import { copyFile, mkdir, readdir, rm, stat } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const progetto = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const assets = join(progetto, 'public/assets')
const originali = resolve(progetto, '..', 'possibilia-originali')

// Lato più lungo, in pixel, per ogni cartella
const cartelle = { carte: 1100, contorni: 1000, logo: 1600, sfondi: 2900 }

const mega = (byte) => (byte / 1_000_000).toFixed(1) + ' MB'
let prima = 0
let dopo = 0

for (const [nome, lato] of Object.entries(cartelle)) {
  const file = existsSync(join(assets, nome)) ? await readdir(join(assets, nome)) : []
  const png = file.filter((f) => /\.png$/i.test(f))
  let a = 0
  let b = 0

  for (const f of png) {
    const partenza = join(assets, nome, f)
    const arrivo = partenza.replace(/\.png$/i, '.webp')
    await sharp(partenza)
      .resize({ width: lato, height: lato, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85, alphaQuality: 100, effort: 5 })
      .toFile(arrivo)

    // Il PNG si toglie dal progetto solo dopo averne messo una copia al sicuro
    const copia = join(originali, nome, f)
    await mkdir(dirname(copia), { recursive: true })
    await copyFile(partenza, copia)
    const peso = (await stat(partenza)).size
    if ((await stat(copia)).size !== peso) throw new Error(`Copia non riuscita: ${f}`)
    a += peso
    b += (await stat(arrivo)).size
    await rm(partenza)
  }

  if (png.length) console.log(`${nome}: ${png.length} immagini, da ${mega(a)} a ${mega(b)}`)
  prima += a
  dopo += b
}

console.log(
  prima
    ? `\nFatto! Da ${mega(prima)} a ${mega(dopo)}.\nGli originali sono in: ${originali}`
    : 'Non ci sono PNG da alleggerire: è già tutto a posto.',
)
