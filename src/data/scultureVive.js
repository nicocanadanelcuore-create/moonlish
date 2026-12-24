// Come si muove ogni scultura. Le misure sono in pixel del disegno originale.
// "t" sono i secondi passati da quando si è posata sul pavimento.

const { sin, PI, max, min, abs, hypot } = Math
const tra = (v, a = 0, b = 1) => max(a, min(b, v))
const liscia = (a, b, v) => {
  const k = tra((v - a) / (b - a))
  return k * k * (3 - 2 * k)
}

// Quanto è avanzata un'azione che si ripete: da 0 a 1 mentre accade, -1 quando non accade
const ogni = (t, periodo, inizio, durata) => {
  const p = (((t - inizio) % periodo) + periodo) % periodo
  return t >= inizio && p < durata ? p / durata : -1
}
// Va e torna: sale, resta su, scende
const vaTorna = (k, sale = 0.25, scende = 0.25) => (k < 0 ? 0 : liscia(0, sale, k) * (1 - liscia(1 - scende, 1, k)))
// Un colpo che si accende e si spegne
const colpo = (k) => (k < 0 ? 0 : sin(PI * k))

// Sposta i punti come se girassero intorno a un perno, sempre di più allontanandosi
function gira(x, y, [px, py], angolo) {
  const c = Math.cos(angolo)
  const s = sin(angolo)
  return [(x - px) * (c - 1) - (y - py) * s, (x - px) * s + (y - py) * (c - 1)]
}

// Uno sguardo che si sposta a scatti: [secondo, x, y], in ciclo
function sguardo(t, periodo, tappe) {
  const p = t % periodo
  let [, x, y] = tappe[tappe.length - 1]
  for (const [quando, nx, ny] of tappe) {
    if (p < quando) break
    const k = liscia(quando, quando + 0.16, p)
    x += (nx - x) * k
    y += (ny - y) * k
  }
  return { dx: x, dy: y }
}

const luccica = (S, x, y, grande, k) => S.luce(x, y, grande * (0.55 + 0.45 * colpo(k)), colpo(k), k * 0.9)

// margine: spazio intorno [sopra, destra, sotto, sinistra] per non tagliare i movimenti
export const vive = {
  // La bambina fa un saltello con la stella
  scultura1: {
    margine: [90, 30, 10, 30],
    disegna(S, t) {
      const k = ogni(t, 6.5, 1.6, 1.25)
      let dy = 0
      let sy = 1
      if (k >= 0) {
        if (k < 0.2) sy = 1 - 0.07 * sin((PI / 2) * (k / 0.2))
        else if (k < 0.72) {
          const v = (k - 0.2) / 0.52
          dy = -72 * 4 * v * (1 - v)
          sy = 1 + 0.045 * (1 - v * 1.4)
        } else sy = 1 - 0.075 * sin(PI * ((k - 0.72) / 0.28)) * (1 - (k - 0.72) / 0.5)
      }
      const vola = -dy / 72
      S.pezzo('base')
      S.pezzo('bambina', {
        dy,
        scala: [2 - sy, sy],
        gira: 0.05 * vola * sin(t * 2),
        perno: [285, 546],
        // La treccia segue in ritardo
        piega: (x, y) => {
          const w = liscia(420, 600, x) * liscia(330, 250, y)
          return [0, w * (sin(t * 1.6) * 3 + vola * 16)]
        },
      })
      luccica(S, 188, 215, 46, ogni(t, 6.5, 2.1, 0.8))
      luccica(S, 104, 60, 26, ogni(t, 5.1, 0.6, 0.7))
    },
  },

  // Il lama chiude gli occhi e la perla luccica
  scultura2: {
    margine: [10, 10, 10, 10],
    disegna(S, t) {
      S.pezzo('base')
      // Occhi chiusi: ora un battito veloce, ora un momento sognante
      const veloce = ogni(t, 7.4, 2.4, 0.22)
      const lento = vaTorna(ogni(t, 7.4, 5, 1.9), 0.1, 0.1)
      S.pezzo('palpebra', { alfa: max(veloce >= 0 ? 1 : 0, lento) })
      luccica(S, 319, 295, 48, ogni(t, 4.3, 1, 0.9))
      luccica(S, 331, 286, 22, ogni(t, 4.3, 1.55, 0.6))
    },
  },

  // Cupido scocca la freccia, che vola via lasciando una scia di cuoricini; poi ne arriva un'altra
  scultura3: {
    margine: [30, 330, 10, 40],
    disegna(S, t) {
      const k = ogni(t, 7.5, 2, 4)
      const volo = k >= 0.14 ? (k - 0.14) * 4 : 0 // secondi dallo scocco
      const carica = k >= 0 && volo === 0 ? sin((PI / 2) * (k / 0.14)) : 0
      const scossa = volo > 0 ? Math.exp(-volo * 5) * sin(volo * 30) : 0
      const ala = sin(t * 2.2) * 0.05 + (volo > 0 ? Math.exp(-volo * 2) * sin(volo * 14) * 0.12 : 0)
      const corpo = {
        gira: -0.014 * carica + 0.02 * scossa,
        perno: [270, 640],
        piega: (x, y) => gira(x, y, [150, 180], ala * liscia(150, 60, x) * liscia(310, 270, y)),
      }
      // La freccia intera passa dietro all'arco e segue una curva, girandosi con lei
      const via = (v) => [760 * v, -128 * v + 150 * v * v]
      if (volo > 0 && volo < 0.8) {
        const [dx, dy] = via(volo)
        S.pezzo('volo', {
          dx,
          dy,
          gira: Math.atan2(-128 + 300 * volo, 760) + 0.167,
          perno: [430, 152],
          alfa: 1 - liscia(0.42, 0.62, volo),
        })
      }
      S.pezzo('base', corpo)
      if (volo === 0) S.pezzo('freccia', { ...corpo, piega: undefined })
      // Una scia di cuoricini resta nell'aria e sale piano
      for (let i = 0; i < 6; i++) {
        const nato = 0.1 + i * 0.075
        const eta = volo - nato
        if (volo === 0 || eta < 0 || eta > 1.3) continue
        const [cx, cy] = via(nato)
        S.pezzo('cuore', {
          dx: cx - 60 + 6 * sin(eta * 5 + i * 2),
          dy: cy + (i % 2 ? 20 : -18) - 34 * eta,
          perno: [535, 138],
          scala: (0.36 + 0.09 * (i % 3)) * liscia(0, 0.15, eta),
          gira: 1.4 + 0.35 * sin(i * 2.3),
          alfa: 1 - liscia(0.7, 1.3, eta),
        })
      }
      // Poi, tra i luccichii, compare la freccia nuova
      if (volo > 2) {
        S.pezzo('freccia', { ...corpo, piega: undefined, alfa: liscia(2.1, 2.7, volo) })
        luccica(S, 535, 135, 54, volo < 3 ? volo - 2 : -1)
        luccica(S, 450, 150, 26, volo > 2.3 && volo < 3 ? (volo - 2.3) / 0.7 : -1)
      }
    },
  },

  // Il topo si nasconde negli stivali e muove la coda
  scultura4: {
    margine: [30, 20, 10, 30],
    disegna(S, t) {
      const k = ogni(t, 8.5, 2.6, 4.2)
      const nascosto = vaTorna(k, 0.16, 0.3)
      // Prima di riuscire dà una sbirciata
      const sbircia = k > 0.45 && k < 0.7 ? 0.42 * colpo((k - 0.45) / 0.25) : 0
      const giu = k < 0 ? 0 : -20 * colpo(tra(k / 0.1)) + 205 * nascosto * (1 - sbircia)
      const scatto = 0.35 + 0.65 * nascosto
      // La coda scende insieme al corpo, ma la punta resta fuori ad agitarsi
      const codaGiu = giu <= 0 ? giu : 88 * (1 - Math.exp(-giu / 88))
      S.pezzo('fondo', { dy: giu, fino: 184 })
      S.pezzo('coda', {
        dx: max(0, codaGiu) * 0.55,
        dy: codaGiu,
        fino: giu > 1 ? 171 : 1e5,
        piega: (x, y) =>
          gira(x, y, [62, 158], liscia(165, 60, y) * (0.3 * scatto * sin(t * 2.2) + 0.12 * nascosto * sin(t * 8))),
      })
      const topo = {
        dy: giu,
        gira: 0.018 * sin(t * 1.5),
        perno: [160, 180],
        piega: (x, y) => [0, liscia(255, 290, x) * sin(t * 11) * 1.6 + liscia(60, 10, y) * liscia(120, 150, x) * sin(t * 2.3) * 2],
      }
      const dentro = giu > 4 || (k > 0.08 && nascosto > 0.02)
      if (dentro) S.pezzo('topo', { ...topo, fino: 182 })
      S.pezzo('stivali')
      if (!dentro) S.pezzo('topo', topo)
      if (!dentro) luccica(S, 168, 74, 34, ogni(t, 8.5, 1, 0.8))
    },
  },

  // Il coniglio solleva a fatica la bacchetta, barcolla e la riappoggia
  scultura5: {
    margine: [60, 120, 14, 120],
    disegna(S, t) {
      const k = ogni(t, 7.6, 1, 6)
      const sforzo = k < 0 ? 0 : liscia(0, 0.14, k) * (1 - liscia(0.88, 0.93, k))
      const tonfo = k > 0.93 ? sin(PI * ((k - 0.93) / 0.07)) : 0
      const trema = sforzo * sin(t * 24) * 0.9
      const alza = 24 * sforzo + 5 * sforzo * sin(t * 2.1) + trema - 4 * tonfo
      // La bacchetta è rigida: gira tutta intera intorno alle zampe
      const mani = [116, 584]
      const a = sforzo * (0.105 * sin(t * 1.55) + 0.03 * sin(t * 3.4 + 1)) + 0.012 * tonfo * sin(t * 30)
      const segue = 26 * a
      S.pezzo('corpo', {
        piega: (x, y) => {
          // Il codino sale insieme al corpo, i piedi restano a terra
          const w = max(liscia(772, 640, y), liscia(220, 232, x) * liscia(772, 752, y))
          return [segue * w, -alza * w]
        },
      })
      S.pezzo('bacchetta', {
        dx: segue,
        dy: -alza,
        gira: a,
        perno: mani,
        // Il nastro sventola
        piega: (x, y) => [liscia(112, 60, x) * liscia(320, 350, y) * liscia(540, 500, y) * 9 * sin(t * 2.4 - y * 0.03), 0],
      })
      S.pezzo('davanti', {
        dx: segue,
        dy: -alza,
        piega: (x, y) => {
          const orecchie = liscia(262, 370, x) * liscia(540, 600, y)
          return [-orecchie * a * 60, orecchie * (6 * sin(t * 2.6) + alza * 0.5)]
        },
      })
      const inCima = (x, y) => {
        const [gx, gy] = gira(x, y, mani, a)
        return [x + gx + segue, y + gy - alza]
      }
      luccica(S, ...inCima(150, 110), 62, ogni(t, 4.4, 0.8, 1))
      luccica(S, ...inCima(250, 90), 30, ogni(t, 3.7, 1.9, 0.8))
      luccica(S, ...inCima(60, 135), 26, ogni(t, 5.3, 2.7, 0.8))
    },
  },

  // La sirena lancia in alto la perla e la riprende
  scultura6: {
    margine: [130, 20, 10, 20],
    disegna(S, t) {
      const k = ogni(t, 7.2, 2.2, 1.9)
      const prepara = k >= 0 && k < 0.14 ? sin(PI * (k / 0.14)) : 0
      const v = k >= 0.1 && k < 0.84 ? (k - 0.1) / 0.74 : -1
      const su = v >= 0 ? 178 * 4 * v * (1 - v) : 0
      const presa = k >= 0.84 ? sin(PI * ((k - 0.84) / 0.16)) : 0
      const mano = 9 * prepara + 10 * presa - (v >= 0 && v < 0.2 ? 9 * sin(PI * (v / 0.2)) : 0)
      const guarda = v >= 0 ? sin(PI * v) : 0
      S.pezzo('base', {
        piega: (x, y) => {
          // La mano accompagna, la testa segue la perla
          const m = liscia(262, 300, x) * liscia(200, 110, y)
          const testa = liscia(125, 85, y) * liscia(250, 235, x)
          const capelli = liscia(150, 20, x) * liscia(270, 220, y) * liscia(20, 90, y)
          const [gx, gy] = gira(x, y, [195, 125], -0.07 * guarda * testa)
          return [gx + capelli * 4 * sin(t * 1.4 + y * 0.03), gy + mano * m]
        },
      })
      S.pezzo('perla', { dy: mano - su, gira: v >= 0 ? v * 6.28 : 0, perno: [320, 82] })
      luccica(S, 313, 74 + mano - su, 44, ogni(t, 7.2, 5.2, 0.9))
      if (v > 0.25 && v < 0.75) S.luce(313, 74 - su, 40 * colpo((v - 0.25) / 0.5), colpo((v - 0.25) / 0.5), v * 3)
    },
  },

  // Il camaleonte si dimena per liberarsi dalla sua lingua
  scultura8: {
    margine: [30, 70, 10, 70],
    disegna(S, t) {
      // È di pietra: si inclina tutto d'un pezzo e a strattoni, piega solo il collo della lingua
      const lotta = vaTorna(ogni(t, 6.4, 1.8, 3), 0.12, 0.2)
      const strappo = Math.tanh(4 * sin(t * 5.2)) + 0.12 * sin(t * 31)
      const a = 0.022 * sin(t * 1.1) + 0.085 * lotta * strappo
      const mossa = (x, y) => gira(x, y, [205, 540], a * liscia(575, 455, y))
      const [zx, zy] = mossa(116, 236)
      S.pezzo('zampa', { dx: zx, dy: zy, gira: a + 0.06 * sin(t * 1.9) + 0.38 * lotta * Math.tanh(3 * sin(t * 9)), perno: [116, 236] })
      S.pezzo('base', { piega: mossa })
      // L'occhio gira qua e là, in cerca di aiuto
      const giro = t * 1.1
      const ox = lotta * -30 * (0.5 - 0.5 * Math.cos(t * 5)) - (1 - lotta) * 26 * (0.5 + 0.5 * sin(giro)) * liscia(0, 1, t)
      const oy = (1 - lotta) * 7 * sin(giro * 1.7) * liscia(0, 1, t) - 5 * lotta
      const [mx, my] = mossa(156, 67)
      S.pezzo('pupilla', { dx: mx + ox, dy: my + oy })
    },
  },

  // Il fenicottero ogni tanto appoggia la zampa, poi la rialza
  scultura9: {
    margine: [20, 20, 10, 20],
    disegna(S, t) {
      const k = vaTorna(ogni(t, 8, 2, 4.4), 0.22, 0.24)
      const scatto = 0.03 * sin(t * 1.7)
      const stinco = -1.12 * k + scatto * (1 - k)
      const ginocchio = [345, 324]
      const caviglia = [211, 339]
      const [cx, cy] = gira(...caviglia, ginocchio, stinco)
      const testa = (x, y) => gira(x, y, [170, 245], (0.05 * sin(t * 1.1) + 0.07 * k) * liscia(215, 120, y) * liscia(240, 200, x))
      S.pezzo('base', { piega: testa })
      S.pezzo('piede', { dx: cx, dy: cy, gira: 0.62 * k + scatto * 1.6 * (1 - k) + 0.12 * k * sin(t * 6) * (k > 0.95 ? 1 : 0), perno: caviglia })
      S.pezzo('stinco', { gira: stinco, perno: ginocchio })
      S.pezzo('ginocchio')
    },
  },

  // La Fochessa ogni tanto apre l'occhio e guarda di lato; il vento muove la piuma
  scultura11: {
    margine: [40, 20, 10, 50],
    disegna(S, t) {
      S.pezzo('base', {
        piega: (x, y) => {
          const w = liscia(25, 190, hypot(x - 205, y - 95)) * liscia(225, 195, y) * liscia(235, 205, x) * liscia(170, 140, x * 0.45 + y * 0.62)
          return gira(x, y, [205, 95], w * (0.09 * sin(t * 1.5) + 0.035 * sin(t * 3.7)))
        },
      })
      const k = ogni(t, 8.5, 2, 4.6)
      const batte = k > 0.52 && k < 0.57
      const aperto = k < 0 || batte ? 0 : vaTorna(k, 0.07, 0.07)
      if (k >= 0 && aperto > 0.12) {
        const occhio = { scala: [1, aperto], perno: [246, 200] }
        // Prima guarda avanti, poi con la coda dell'occhio verso di te, poi di nuovo avanti
        const lato = liscia(0.2, 0.26, k) * (1 - liscia(0.8, 0.86, k))
        S.pezzo('liscio')
        S.pezzo('bianco', occhio)
        S.pezzo('iride', { ...occhio, dx: 9 - 22 * lato, dy: -3 + 7 * lato })
        S.pezzo('contorno', occhio)
      }
      luccica(S, 150, 268, 30, ogni(t, 5.4, 1.4, 0.9))
      luccica(S, 246, 374, 26, ogni(t, 6.6, 3.6, 0.9))
    },
  },

  // L'uccellino vola su e si riappoggia, il coniglio muove le orecchie,
  // cane e gatto si guardano intorno e il gatto chiude gli occhi
  scultura12: {
    margine: [130, 70, 10, 70],
    disegna(S, t) {
      const k = ogni(t, 8.2, 2.2, 3.6)
      const volo = vaTorna(k, 0.24, 0.26)
      const apre = k < 0 ? 0 : liscia(0, 0.1, k) * (1 - liscia(0.9, 1, k))
      const su = -96 * volo + 5 * volo * sin(t * 5)
      const lato = 12 * volo * sin(t * 1.9)
      const orecchie = 0.05 * sin(t * 1.4) + 0.2 * colpo(ogni(t, 4.1, 1, 0.5)) + 0.16 * volo * abs(sin(t * 4))
      S.pezzo('base', {
        piega: (x, y) => {
          const s = liscia(132, 90, x) * liscia(165, 140, y)
          const d = liscia(212, 250, x) * liscia(165, 140, y)
          const coda = liscia(228, 320, x) * liscia(395, 420, y) * liscia(530, 500, y)
          const [ax, ay] = gira(x, y, [122, 138], -orecchie * s)
          const [bx, by] = gira(x, y, [218, 138], orecchie * d)
          return [ax + bx + coda * 7 * sin(t * 1.8), ay + by]
        },
      })
      // Gli occhi del cane e del gatto si guardano intorno
      S.pezzo('occhicane', sguardo(t, 9, [[0, 0, 0], [1.2, -11, 1], [2.9, 13, 0], [4.6, 13, 0], [5.4, -10, 1], [6.8, 0, 0]]))
      S.pezzo('occhigatto', sguardo(t, 7.7, [[0, 0, 0], [2.3, 11, 2], [4.4, -8, 0], [5.9, 0, 0]]))
      S.pezzo('ciglia')
      const chiusi = ogni(t, 4.7, 1.8, 0.22) >= 0 || ogni(t, 9.4, 5.6, 1.1) >= 0
      S.pezzo('palpebre', { alfa: chiusi ? 1 : 0 })

      // Le ali si aprono dietro al corpo e sbattono
      const batte = sin(t * 17)
      const ala = { alfa: liscia(0, 0.35, apre), dy: su - 104 }
      const g = 0.35 + 0.62 * batte
      const grande = 0.35 + 0.42 * apre
      S.pezzo('ala', { ...ala, dx: 28 + lato, perno: [125, 182], scala: grande, gira: g })
      S.pezzo('ala', { ...ala, dx: 60 + lato, perno: [125, 182], scala: [-grande, grande], gira: -g })
      S.pezzo('uccello', { dx: lato, dy: su, gira: 0.05 * volo * sin(t * 1.9) + 0.02 * sin(t * 2.1), perno: [168, 136] })
    },
  },
}
