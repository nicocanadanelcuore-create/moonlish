// Un piccolo motore per far muovere i disegni: ogni pezzo è un'immagine stesa su una
// griglia elastica, che si può spostare, girare e piegare senza ridisegnarla.
import strati from './strati.json'

const QUADRI = 26

const VERTICI = `#version 300 es
in vec2 posto; in vec2 uv; uniform vec4 vista; out vec2 vUv; out vec2 vPosto;
void main() { vUv = uv; vPosto = posto;
  gl_Position = vec4((posto.x - vista.x) / vista.z * 2. - 1., 1. - (posto.y - vista.y) / vista.w * 2., 0., 1.); }`

const PIXEL = `#version 300 es
precision mediump float;
in vec2 vUv; in vec2 vPosto; uniform sampler2D foto; uniform float alfa; uniform float fino; uniform float stella; out vec4 esce;
void main() {
  if (vPosto.y > fino) discard;
  if (stella > 0.) {
    vec2 p = abs(vUv * 2. - 1.);
    float punte = smoothstep(.17, .0, pow(p.x, .5) * pow(p.y, .5)) * smoothstep(1., .35, length(p));
    float alone = smoothstep(.6, 0., length(p));
    esce = vec4(1., 1., 1. , 1.) * max(punte, alone * alone * .75) * alfa;
  } else esce = texture(foto, vUv) * alfa;
}`

const caricaFoto = async (src) => {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

export async function creaScena(tela, numero, { margine, larga, alta }) {
  const pezzi = strati[numero] ?? { tutto: [0, 0, larga, alta] }
  const nomi = Object.keys(pezzi)
  const foto = await Promise.all(
    nomi.map((n) =>
      caricaFoto(n === 'tutto' ? `/assets/sculture/scultura${numero}.webp` : `/assets/sculture/vive/${numero}-${n}.webp`),
    ),
  )

  const gl = tela.getContext('webgl2', { premultipliedAlpha: true, antialias: true })
  if (!gl) throw new Error('WebGL non disponibile')

  const programma = gl.createProgram()
  for (const [tipo, testo] of [
    [gl.VERTEX_SHADER, VERTICI],
    [gl.FRAGMENT_SHADER, PIXEL],
  ]) {
    const parte = gl.createShader(tipo)
    gl.shaderSource(parte, testo)
    gl.compileShader(parte)
    gl.attachShader(programma, parte)
  }
  gl.linkProgram(programma)
  if (!gl.getProgramParameter(programma, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(programma))
  gl.useProgram(programma)
  const dove = Object.fromEntries(['vista', 'alfa', 'fino', 'stella'].map((n) => [n, gl.getUniformLocation(programma, n)]))

  // Griglia: posizioni aggiornate a ogni fotogramma, coordinate dell'immagine fisse
  const lato = QUADRI + 1
  const posti = new Float32Array(lato * lato * 2)
  const uv = new Float32Array(lato * lato * 2)
  const indici = []
  for (let r = 0; r < lato; r++)
    for (let c = 0; c < lato; c++) {
      const i = r * lato + c
      uv[i * 2] = c / QUADRI
      uv[i * 2 + 1] = r / QUADRI
      if (r < QUADRI && c < QUADRI) indici.push(i, i + 1, i + lato, i + 1, i + lato + 1, i + lato)
    }
  const attributo = (nome, dati, uso) => {
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, dati, uso)
    const l = gl.getAttribLocation(programma, nome)
    gl.enableVertexAttribArray(l)
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0)
    return b
  }
  attributo('uv', uv, gl.STATIC_DRAW)
  const bufferPosti = attributo('posto', posti, gl.DYNAMIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indici), gl.STATIC_DRAW)

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const texture = Object.fromEntries(
    foto.map((img, i) => {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return [nomi[i], t]
    }),
  )
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  const [su, destra, giu, sinistra] = margine
  const vista = [-sinistra, -su, larga + sinistra + destra, alta + su + giu]

  function stendi([x, y, w, h], { dx = 0, dy = 0, gira = 0, perno = [0, 0], scala = 1, piega } = {}) {
    const [sx, sy] = Array.isArray(scala) ? scala : [scala, scala]
    const cos = Math.cos(gira)
    const sen = Math.sin(gira)
    for (let i = 0; i < lato * lato; i++) {
      let px = x + uv[i * 2] * w
      let py = y + uv[i * 2 + 1] * h
      if (piega) {
        const [ax, ay] = piega(px, py)
        px += ax
        py += ay
      }
      const ox = (px - perno[0]) * sx
      const oy = (py - perno[1]) * sy
      posti[i * 2] = perno[0] + ox * cos - oy * sen + dx
      posti[i * 2 + 1] = perno[1] + ox * sen + oy * cos + dy
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferPosti)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, posti)
  }

  return {
    pulisci() {
      gl.viewport(0, 0, tela.width, tela.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform4f(dove.vista, ...vista)
    },
    // Disegna un pezzo. "fino" lo taglia sotto una certa altezza
    pezzo(nome, come = {}) {
      const { alfa = 1, fino = 1e5 } = come
      if (alfa <= 0) return
      stendi(pezzi[nome], come)
      gl.uniform1f(dove.stella, 0)
      gl.uniform1f(dove.alfa, alfa)
      gl.uniform1f(dove.fino, fino)
      gl.bindTexture(gl.TEXTURE_2D, texture[nome])
      gl.drawElements(gl.TRIANGLES, indici.length, gl.UNSIGNED_SHORT, 0)
    },
    // Un luccichio a quattro punte
    luce(x, y, grande, alfa, gira = 0) {
      if (alfa <= 0.01) return
      stendi([x - grande, y - grande, grande * 2, grande * 2], { gira, perno: [x, y] })
      gl.uniform1f(dove.stella, 1)
      gl.uniform1f(dove.alfa, alfa)
      gl.uniform1f(dove.fino, 1e5)
      gl.drawElements(gl.TRIANGLES, indici.length, gl.UNSIGNED_SHORT, 0)
    },
    butta() {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
