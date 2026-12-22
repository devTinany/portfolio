import * as THREE from "three"

// esfera de particulas no inicio: respira com o tempo e inclina-se para o rato
const canvas = document.querySelector(".cena")
const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches

function temWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"))
  } catch {
    return false
  }
}

if (canvas && temWebGL()) iniciar()

function iniciar() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

  const cena = new THREE.Scene()
  const camara = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
  camara.position.set(0, 0, 6)

  // pontos espalhados por igual na superficie da esfera (espiral de fibonacci)
  const telemovel = window.innerWidth < 700
  const total = telemovel ? 9000 : 18000
  const posicoes = new Float32Array(total * 3)
  const aleatorio = new Float32Array(total)
  const dourado = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < total; i++) {
    const y = 1 - (i / (total - 1)) * 2
    const raio = Math.sqrt(1 - y * y)
    const angulo = dourado * i
    posicoes.set([Math.cos(angulo) * raio, y, Math.sin(angulo) * raio], i * 3)
    aleatorio[i] = Math.random()
  }
  const geometria = new THREE.BufferGeometry()
  geometria.setAttribute("position", new THREE.BufferAttribute(posicoes, 3))
  geometria.setAttribute("aleatorio", new THREE.BufferAttribute(aleatorio, 1))

  const uniforms = {
    uTempo: { value: 0 },
    uForca: { value: 0.32 },
    uTamanho: { value: renderer.getPixelRatio() * (telemovel ? 3.6 : 3.0) },
    uOuro: { value: new THREE.Color("#d9b25a") },
    uVerde: { value: new THREE.Color("#3fae8c") },
    uEntrada: { value: 0 }
  }

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTempo;
      uniform float uForca;
      uniform float uTamanho;
      uniform float uEntrada;
      attribute float aleatorio;
      varying float vMistura;
      varying float vBrilho;

      // ruido simplex 3d (Ashima Arts, licenca MIT)
      vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
      float snoise(vec3 v) {
        const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + 2.0 * C.xxx;
        vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
        i = mod(i, 289.0);
        vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
        float n_ = 1.0 / 7.0;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);
        vec4 x = x_ * ns.x + ns.yyyy;
        vec4 y = y_ * ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0) * 2.0 + 1.0;
        vec4 s1 = floor(b1) * 2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
        vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
        m = m * m;
        return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
      }

      void main() {
        float ruido = snoise(position * 1.4 + vec3(0.0, uTempo * 0.18, 0.0));
        float detalhe = snoise(position * 3.6 - uTempo * 0.1) * 0.35;
        float onda = (ruido + detalhe) * uForca;
        // na entrada os pontos chegam de longe e assentam na esfera
        float chegada = mix(4.0 + aleatorio * 6.0, 1.0, uEntrada);
        vec3 novo = position * (1.6 + onda) * chegada;

        vec4 vista = modelViewMatrix * vec4(novo, 1.0);
        gl_Position = projectionMatrix * vista;
        gl_PointSize = uTamanho * (0.6 + aleatorio * 0.9) * (6.0 / -vista.z);

        vMistura = smoothstep(-0.35, 0.45, ruido);
        vBrilho = 0.35 + 0.65 * smoothstep(-0.2, 0.6, ruido + detalhe);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uOuro;
      uniform vec3 uVerde;
      varying float vMistura;
      varying float vBrilho;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float suave = smoothstep(0.5, 0.0, d);
        vec3 cor = mix(uVerde, uOuro, vMistura);
        gl_FragColor = vec4(cor, suave * vBrilho * 1.15);
      }
    `
  })

  const pontos = new THREE.Points(geometria, material)
  const grupo = new THREE.Group()
  grupo.add(pontos)
  cena.add(grupo)

  // poeira solta a volta, para dar profundidade
  const poeiraTotal = telemovel ? 300 : 700
  const poeiraPos = new Float32Array(poeiraTotal * 3)
  for (let i = 0; i < poeiraTotal; i++) {
    poeiraPos.set([(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8 - 2], i * 3)
  }
  const poeiraGeo = new THREE.BufferGeometry()
  poeiraGeo.setAttribute("position", new THREE.BufferAttribute(poeiraPos, 3))
  const poeira = new THREE.Points(poeiraGeo, new THREE.PointsMaterial({
    color: "#ece8df", size: 0.012, transparent: true, opacity: 0.35, depthWrite: false
  }))
  cena.add(poeira)

  // a esfera fica a direita no computador e ao centro no telemovel
  function encaixar() {
    const largura = canvas.clientWidth
    const altura = canvas.clientHeight
    renderer.setSize(largura, altura, false)
    camara.aspect = largura / altura
    camara.updateProjectionMatrix()
    const estreito = largura < 900
    grupo.position.set(estreito ? 0 : 1.9, estreito ? 0.6 : 0, 0)
    grupo.scale.setScalar(estreito ? 0.78 : 1)
  }
  encaixar()
  window.addEventListener("resize", encaixar)

  const rato = { x: 0, y: 0 }
  window.addEventListener("pointermove", (e) => {
    rato.x = (e.clientX / window.innerWidth) * 2 - 1
    rato.y = (e.clientY / window.innerHeight) * 2 - 1
  })

  // so desenha quando o inicio esta a vista
  let visivel = true
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting }).observe(canvas)

  // o gsap (animacoes.js) mexe nestes valores: entrada e scroll
  window.cena = { uniforms, grupo, camara }

  const relogio = new THREE.Clock()
  function desenhar() {
    requestAnimationFrame(desenhar)
    if (!visivel) return
    const t = relogio.getElapsedTime()
    uniforms.uTempo.value = parado ? 0 : t
    pontos.rotation.y = parado ? 0 : t * 0.06
    grupo.rotation.x += (rato.y * 0.25 - grupo.rotation.x) * 0.04
    grupo.rotation.y += (rato.x * 0.35 - grupo.rotation.y) * 0.04
    poeira.rotation.y = t * 0.01
    renderer.render(cena, camara)
  }
  desenhar()
  document.dispatchEvent(new Event("cena-pronta"))
}
