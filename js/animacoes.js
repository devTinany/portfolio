// animacoes da pagina: entrada, scroll, botoes magneticos e cursor
gsap.registerPlugin(ScrollTrigger, SplitText)

const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const comRato = window.matchMedia("(hover: hover) and (pointer: fine)").matches
const ingles = window.lingua === "en"

document.body.classList.add("a-carregar")

// scroll suave, ligado ao relogio do gsap para o ScrollTrigger acompanhar
let lenis = null
if (!parado && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1 })
  lenis.stop()
  lenis.on("scroll", ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const alvo = document.querySelector(a.getAttribute("href"))
    if (!alvo || !lenis) return
    e.preventDefault()
    lenis.scrollTo(alvo, { offset: a.getAttribute("href") === "#inicio" ? 0 : -40, duration: 1.6 })
  })
})

// hora de luanda no inicio
const hora = document.querySelector(".hero-hora")
const mostrarHora = () => {
  hora.textContent = new Intl.DateTimeFormat(ingles ? "en-GB" : "pt-PT", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Luanda" }).format(new Date())
}
mostrarHora()
setInterval(mostrarHora, 15000)

// espera pelas letras, para o texto nao saltar depois de partido, mas nunca mais de 2 segundos
Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))]).then(() => {
  const titulo = new SplitText(".hero-titulo .linha", { type: "words", mask: "words" })
  const contacto = new SplitText(".contacto-titulo .linha", { type: "words", mask: "words" })

  entrada(titulo)
  aoScroll(contacto)
})

// ecra de entrada e depois o inicio
function entrada(titulo) {
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } })

  const conta = { n: 0 }
  const numero = document.querySelector(".entrada-conta")
  tl.from(".entrada-nome > *", { yPercent: 110, duration: 1.1, stagger: 0.08 })
    .to(".entrada-barra i", { scaleX: 1, duration: 1.1, ease: "power2.inOut" }, 0.2)
    .to(conta, { n: 100, duration: 1.1, ease: "power2.inOut", onUpdate: () => { numero.textContent = String(Math.round(conta.n)).padStart(3, "0") } }, 0.2)
    .to(".entrada-nome > *", { yPercent: -110, duration: 0.8, stagger: 0.05, ease: "expo.in" }, "+=0.1")
    .to([".entrada-barra", ".entrada-conta"], { opacity: 0, duration: 0.3 }, "<")
    .to(".entrada", { yPercent: -100, duration: 1, ease: "expo.inOut" }, "-=0.2")
    .add(() => {
      document.body.classList.remove("a-carregar")
      document.querySelector(".entrada").remove()
      if (lenis) lenis.start()
    })
    .from(titulo.words, { yPercent: 115, duration: 1.3, stagger: 0.06 }, "-=0.45")
    .from(".hero-etiqueta", { y: 20, opacity: 0, duration: 1 }, "<0.1")
    .from([".hero-texto", ".hero-botoes"], { y: 30, opacity: 0, duration: 1.1, stagger: 0.1 }, "<0.3")
    .from(".topo", { y: -30, opacity: 0, duration: 1, clearProps: "transform,opacity" }, "<")
    .from(".hero-rodape", { y: 20, opacity: 0, duration: 1 }, "<0.3")

  // os pontos da esfera chegam de longe quando a cortina sobe
  const juntar = () => gsap.to(window.cena.uniforms.uEntrada, { value: 1, duration: 3.2, ease: "expo.out", delay: parado ? 0 : 1.6 })
  if (window.cena) juntar()
  else document.addEventListener("cena-pronta", juntar, { once: true })

  if (parado) tl.progress(1)
}

function aoScroll(contacto) {
  // fundo no topo depois de descer um pouco; esconde ao descer e volta ao subir
  const topo = document.querySelector(".topo")
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (s) => {
      topo.classList.toggle("com-fundo", s.scroll() > 80)
      topo.classList.toggle("escondido", s.direction === 1 && s.scroll() > 600)
    }
  })

  if (parado) return

  // ao sair do inicio a esfera afasta-se e o texto sobe
  gsap.to(".hero-conteudo", {
    yPercent: -18, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  })
  const quandoCena = (fazer) => window.cena ? fazer() : document.addEventListener("cena-pronta", fazer, { once: true })
  quandoCena(() => {
    gsap.to(window.cena.camara.position, {
      z: 9, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    })
    gsap.to(window.cena.uniforms.uForca, {
      value: 0.9, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    })
  })

  // titulos das seccoes palavra a palavra
  document.querySelectorAll(".revela").forEach((el) => {
    const partes = new SplitText(el, { type: "words", mask: "words" })
    gsap.from(partes.words, {
      yPercent: 110, duration: 1.2, stagger: 0.06, ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 85%" }
    })
  })

  // projeto em destaque
  gsap.from(".destaque-info > *", {
    y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out",
    scrollTrigger: { trigger: ".destaque", start: "top 75%" }
  })
  gsap.fromTo(".janela",
    { rotateX: 24, rotateY: -14, y: 80, scale: 0.92 },
    { rotateX: 0, rotateY: 0, y: 0, scale: 1, ease: "none",
      scrollTrigger: { trigger: ".destaque-ecra", start: "top 95%", end: "center 55%", scrub: 1 } })

  // as capturas vao trocando dentro da janela
  const imagens = gsap.utils.toArray(".janela-imagens img")
  gsap.set(imagens.slice(1), { opacity: 0 })
  const troca = gsap.timeline({ repeat: -1, paused: true })
  imagens.forEach((img, i) => {
    const seguinte = imagens[(i + 1) % imagens.length]
    troca.to(seguinte, { opacity: 1, duration: 1, ease: "power2.inOut" }, "+=2.6")
         .to(img, { opacity: 0, duration: 1, ease: "power2.inOut" }, "<")
  })
  ScrollTrigger.create({
    trigger: ".janela", start: "top bottom", end: "bottom top",
    onToggle: (s) => (s.isActive ? troca.play() : troca.pause())
  })

  // numeros a contar
  document.querySelectorAll("[data-conta]").forEach((el) => {
    const alvo = Number(el.dataset.conta)
    const mais = el.dataset.mais || ""
    const valor = { n: 0 }
    gsap.to(valor, {
      n: alvo, duration: 2.2, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
      onUpdate: () => { el.textContent = Math.round(valor.n).toLocaleString(ingles ? "en-US" : "pt-PT") + mais }
    })
  })
  gsap.from(".numero", {
    y: 30, opacity: 0, duration: 1, stagger: 0.08, ease: "expo.out",
    scrollTrigger: { trigger: ".numeros", start: "top 85%" }
  })

  // mosaico do projeto
  gsap.from(".mosaico-cabeca > *", {
    y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out",
    scrollTrigger: { trigger: ".mosaico-cabeca", start: "top 85%" }
  })
  gsap.utils.toArray(".bloco").forEach((b) => {
    gsap.from(b, {
      y: 70, opacity: 0, duration: 1.2, ease: "expo.out",
      scrollTrigger: { trigger: b, start: "top 90%" }
    })
  })
  gsap.from(".chips li", {
    y: 14, opacity: 0, duration: 0.6, stagger: 0.03, ease: "power3.out",
    scrollTrigger: { trigger: ".bloco-modulos", start: "top 80%" }
  })
  gsap.from(".codigo", {
    opacity: 0, duration: 1.4, ease: "power2.out",
    scrollTrigger: { trigger: ".bloco-codigo", start: "top 75%" }
  })

  // arquitetura: as caixas aparecem e os fios ligam-se
  gsap.from(".arq-intro", {
    y: 30, opacity: 0, duration: 1.1, ease: "expo.out",
    scrollTrigger: { trigger: ".arq-intro", start: "top 85%" }
  })
  const arq = gsap.timeline({ scrollTrigger: { trigger: ".arq", start: "top 78%" } })
  arq.from(".arq .no", { y: 40, opacity: 0, scale: 0.94, duration: 1, stagger: 0.12, ease: "expo.out" })
     .from(".arq .fio", { scale: 0, duration: 0.8, stagger: 0.12, ease: "expo.inOut" }, 0.3)
  gsap.from(".arq-notas > div", {
    y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out",
    scrollTrigger: { trigger: ".arq-notas", start: "top 85%" }
  })
  gsap.from(".outro", {
    y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out",
    scrollTrigger: { trigger: ".outros", start: "top 80%" }
  })

  // texto do sobre acende palavra a palavra com o scroll
  const grande = new SplitText(".revela-palavras", { type: "words", wordsClass: "palavra" })
  gsap.to(grande.words, {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: ".revela-palavras", start: "top 80%", end: "bottom 45%", scrub: true }
  })
  gsap.fromTo(".sobre-foto img", { yPercent: -10 }, {
    yPercent: 0, ease: "none",
    scrollTrigger: { trigger: ".sobre-foto", start: "top bottom", end: "bottom top", scrub: true }
  })
  gsap.from(".sobre-foto", {
    clipPath: "inset(100% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut",
    scrollTrigger: { trigger: ".sobre-foto", start: "top 80%" }
  })

  // percurso: a linha dourada desce com o scroll
  const percurso = document.querySelector(".percurso")
  const linha = document.createElement("span")
  linha.className = "percurso-linha"
  percurso.prepend(linha)
  gsap.to(linha, {
    scaleY: 1, ease: "none",
    scrollTrigger: { trigger: percurso, start: "top 75%", end: "bottom 60%", scrub: true }
  })
  gsap.from(".percurso li", {
    x: -20, opacity: 0, duration: 1, stagger: 0.12, ease: "expo.out",
    scrollTrigger: { trigger: percurso, start: "top 80%" }
  })

  gsap.from(".stack-grupo", {
    y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out",
    scrollTrigger: { trigger: ".stack", start: "top 82%" }
  })
  gsap.from(".stack-grupo li", {
    x: -16, opacity: 0, duration: 0.8, stagger: 0.03, ease: "expo.out",
    scrollTrigger: { trigger: ".stack", start: "top 78%" }
  })

  gsap.from(contacto.words, {
    yPercent: 115, duration: 1.3, stagger: 0.07, ease: "expo.out",
    scrollTrigger: { trigger: ".contacto", start: "top 70%" }
  })
  gsap.from([".contacto-email", ".redes"], {
    y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: "expo.out",
    scrollTrigger: { trigger: ".contacto-titulo", start: "top 65%" }
  })
}

// botoes que puxam para o rato
if (comRato && !parado) {
  document.querySelectorAll(".magnetico").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" })
    const y = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" })
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect()
      x((e.clientX - r.left - r.width / 2) * 0.3)
      y((e.clientY - r.top - r.height / 2) * 0.35)
    })
    el.addEventListener("pointerleave", () => { x(0); y(0) })
  })
}

// cursor e previa dos outros projetos
if (comRato) {
  const cursor = document.querySelector(".cursor")
  const cx = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3" })
  const cy = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3" })
  const previa = document.querySelector(".outro-previa")
  const px = gsap.quickTo(previa, "x", { duration: 0.6, ease: "power3" })
  const py = gsap.quickTo(previa, "y", { duration: 0.6, ease: "power3" })

  window.addEventListener("pointermove", (e) => {
    cursor.style.opacity = 1
    cx(e.clientX); cy(e.clientY)
    px(e.clientX + 24); py(e.clientY - 100)
  })
  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("pointerenter", () => cursor.classList.add("grande"))
    el.addEventListener("pointerleave", () => cursor.classList.remove("grande"))
  })

  const img = previa.querySelector("img")
  document.querySelectorAll(".outro").forEach((el) => {
    el.addEventListener("pointerenter", () => {
      img.src = el.dataset.imagem
      gsap.to(previa, { opacity: 1, scale: 1, duration: 0.5, ease: "expo.out" })
    })
    el.addEventListener("pointerleave", () => gsap.to(previa, { opacity: 0, scale: 0.8, duration: 0.4, ease: "expo.out" }))
  })
}

// copiar o email
const botaoEmail = document.querySelector(".contacto-email")
botaoEmail.addEventListener("click", async () => {
  const aviso = botaoEmail.querySelector(".contacto-email-aviso")
  try {
    await navigator.clipboard.writeText(botaoEmail.dataset.email)
    aviso.textContent = ingles ? "copied" : "copiado"
    botaoEmail.classList.add("copiado")
  } catch {
    window.location.href = "mailto:" + botaoEmail.dataset.email
  }
  setTimeout(() => {
    aviso.textContent = ingles ? "copy" : "copiar"
    botaoEmail.classList.remove("copiado")
  }, 2000)
})
