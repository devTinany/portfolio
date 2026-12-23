// fundo 3d do inicio: uma esfera de pontos verdes e po a flutuar
import * as THREE from "three"

const tela = document.querySelector(".cena")
const hero = document.querySelector(".hero")
const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches

const renderer = new THREE.WebGLRenderer({ canvas: tela, alpha: true, antialias: false, powerPreference: "low-power" })
// no telemovel desenha menos pontos e em resolucao normal, para nao pesar
const pequeno = window.matchMedia("(max-width: 820px)").matches
renderer.setPixelRatio(pequeno ? 1 : Math.min(window.devicePixelRatio, 1.5))

const cena = new THREE.Scene()
// camara sem perspetiva: assim a esfera nao se deforma longe do centro do ecra
const vista = 9.4
const camara = new THREE.OrthographicCamera(-vista / 2, vista / 2, vista / 2, -vista / 2, 0.1, 100)
camara.position.z = 9

// pontos redondos: um circulo desenhado num canvas pequeno
function textura() {
  const c = document.createElement("canvas")
  c.width = c.height = 32
  const g = c.getContext("2d")
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  r.addColorStop(0, "rgba(255,255,255,1)")
  r.addColorStop(0.4, "rgba(255,255,255,0.8)")
  r.addColorStop(1, "rgba(255,255,255,0)")
  g.fillStyle = r
  g.fillRect(0, 0, 32, 32)
  return new THREE.CanvasTexture(c)
}
const ponto = textura()

// esfera: pontos espalhados por igual (espiral de fibonacci)
const total = pequeno ? 700 : 1400
const posicoes = new Float32Array(total * 3)
const dourado = Math.PI * (3 - Math.sqrt(5))
for (let i = 0; i < total; i++) {
  const y = 1 - (i / (total - 1)) * 2
  const raio = Math.sqrt(1 - y * y)
  const a = dourado * i
  // um pouco de ruido para nao parecer perfeita demais
  const r = 2.6 + (Math.random() - 0.5) * 0.12
  posicoes[i * 3] = Math.cos(a) * raio * r
  posicoes[i * 3 + 1] = y * r
  posicoes[i * 3 + 2] = Math.sin(a) * raio * r
}
const geoEsfera = new THREE.BufferGeometry()
geoEsfera.setAttribute("position", new THREE.BufferAttribute(posicoes, 3))
const esfera = new THREE.Points(geoEsfera, new THREE.PointsMaterial({
  color: 0xa7f432, size: 3.2, sizeAttenuation: false, map: ponto, transparent: true, opacity: 0.85,
  depthWrite: false, blending: THREE.AdditiveBlending
}))

// aneis finos a volta, como orbitas
const grupo = new THREE.Group()
grupo.add(esfera)
for (const [raio, inclinacao] of [[3.4, 1.2], [3.9, -0.5]]) {
  const anel = new THREE.Mesh(
    new THREE.TorusGeometry(raio, 0.006, 6, 160),
    new THREE.MeshBasicMaterial({ color: 0xa7f432, transparent: true, opacity: 0.25 })
  )
  anel.rotation.x = inclinacao
  anel.rotation.y = inclinacao / 2
  grupo.add(anel)
}
cena.add(grupo)

// po pelo fundo todo
const totalPo = pequeno ? 160 : 500
const po = new Float32Array(totalPo * 3)
for (let i = 0; i < totalPo; i++) {
  po[i * 3] = (Math.random() - 0.5) * 30
  po[i * 3 + 1] = (Math.random() - 0.5) * 18
  po[i * 3 + 2] = (Math.random() - 0.5) * 12 - 3
}
const geoPo = new THREE.BufferGeometry()
geoPo.setAttribute("position", new THREE.BufferAttribute(po, 3))
const nuvem = new THREE.Points(geoPo, new THREE.PointsMaterial({
  color: 0xd6ffa0, size: 2.2, sizeAttenuation: false, map: ponto, transparent: true, opacity: 0.45,
  depthWrite: false, blending: THREE.AdditiveBlending
}))
cena.add(nuvem)

// a esfera fica sempre centrada na foto, com o tamanho da orbita dos icones
const avatar = document.querySelector(".avatar")
let largura = 1, altura = 1
function medir() {
  largura = hero.clientWidth
  altura = hero.clientHeight
  renderer.setSize(largura, altura, false)
  const proporcao = largura / altura
  camara.left = -vista * proporcao / 2
  camara.right = vista * proporcao / 2
  camara.updateProjectionMatrix()
}
function centrar() {
  const caixa = tela.getBoundingClientRect()
  const foto = avatar.getBoundingClientRect()
  // quantos pixeis vale uma unidade 3d no plano da esfera
  const pixeis = altura / vista
  const cx = foto.left + foto.width / 2 - caixa.left - largura / 2
  const cy = foto.top + foto.height / 2 - caixa.top - altura / 2
  grupo.position.set(cx / pixeis, -cy / pixeis, 0)
  // o raio da esfera passa um pouco por fora dos icones que giram
  const raio = avatar.offsetWidth / 2 + 34 + 40
  grupo.scale.setScalar(raio / (2.6 * pixeis))
}
medir()
window.addEventListener("resize", () => { medir(); desenhar() })

// o rato inclina a cena devagar
const rato = { x: 0, y: 0 }
window.addEventListener("pointermove", (e) => {
  rato.x = e.clientX / window.innerWidth - 0.5
  rato.y = e.clientY / window.innerHeight - 0.5
}, { passive: true })

const relogio = new THREE.Clock()
function desenhar() {
  const t = relogio.getElapsedTime()
  esfera.rotation.y = t * 0.12
  esfera.rotation.x = Math.sin(t * 0.2) * 0.15
  grupo.rotation.y += (rato.x * 0.5 - grupo.rotation.y) * 0.04
  grupo.rotation.x += (rato.y * 0.3 - grupo.rotation.x) * 0.04
  nuvem.rotation.y = t * 0.015
  nuvem.position.y = Math.sin(t * 0.3) * 0.2
  centrar()
  renderer.render(cena, camara)
}

// so anda quando o inicio esta a vista e a aba esta aberta
let visivel = true
let pedido = null
function ciclo() {
  desenhar()
  pedido = requestAnimationFrame(ciclo)
}
function ligar() {
  if (parado || pedido || !visivel || document.hidden) return
  pedido = requestAnimationFrame(ciclo)
}
function desligar() {
  if (pedido) cancelAnimationFrame(pedido)
  pedido = null
}
new IntersectionObserver(([e]) => {
  visivel = e.isIntersecting
  visivel ? ligar() : desligar()
}).observe(hero)
document.addEventListener("visibilitychange", () => (document.hidden ? desligar() : ligar()))

desenhar()
ligar()
tela.classList.add("pronta")
