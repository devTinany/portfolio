// movimento da pagina com gsap: entrada, scroll, numeros, faixa e botoes
const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const comRato = window.matchMedia("(hover: hover) and (pointer: fine)").matches
const temGsap = !!(window.gsap && window.ScrollTrigger)

// menu do telemovel
const botaoMenu = document.querySelector(".abrir-menu")
const fecharMenu = () => {
  document.body.classList.remove("menu-aberto")
  botaoMenu.setAttribute("aria-expanded", "false")
}
botaoMenu.addEventListener("click", () => {
  const aberto = document.body.classList.toggle("menu-aberto")
  botaoMenu.setAttribute("aria-expanded", String(aberto))
})

// scroll suave
let lenis = null
if (!parado && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1 })
  if (temGsap) {
    lenis.on("scroll", ScrollTrigger.update)
    gsap.ticker.add((t) => lenis.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  } else {
    const correr = (t) => { lenis.raf(t); requestAnimationFrame(correr) }
    requestAnimationFrame(correr)
  }
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const alvo = document.querySelector(a.getAttribute("href"))
    fecharMenu()
    if (!alvo || !lenis) return
    e.preventDefault()
    lenis.scrollTo(alvo, { offset: a.getAttribute("href") === "#inicio" ? 0 : -20, duration: 1.4 })
  })
})

// o caminho do terminal no topo e o link da seccao onde estamos
const caminho = document.querySelector(".caminho-nome")
const links = [...document.querySelectorAll(".menu a")]
const seccoes = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean)
const subir = document.querySelector(".subir")
const aoDescer = () => {
  const meio = window.scrollY + window.innerHeight * 0.35
  let atual = seccoes[0]
  for (const s of seccoes) if (s.offsetTop <= meio) atual = s
  links.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + atual.id))
  const nome = (links.find((a) => a.classList.contains("ativo"))?.textContent || "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  if (caminho.textContent !== nome) caminho.textContent = nome
  subir.classList.toggle("visivel", window.scrollY > window.innerHeight * 0.8)
}
window.addEventListener("scroll", aoDescer, { passive: true })
aoDescer()

// o cargo escreve-se e apaga-se, um de cada vez
const escrever = document.querySelector(".escrever")
const frases = (window.lingua === "en" ? escrever.dataset.enLista : escrever.dataset.pt).split("|")
escrever.textContent = frases[0]
if (!parado) {
  let frase = 0, letra = frases[0].length, apagar = true
  const passo = () => {
    if (apagar) {
      letra--
      escrever.textContent = frases[frase].slice(0, letra)
      if (letra === 0) { apagar = false; frase = (frase + 1) % frases.length }
      return setTimeout(passo, 35)
    }
    letra++
    escrever.textContent = frases[frase].slice(0, letra)
    if (letra === frases[frase].length) { apagar = true; return setTimeout(passo, 2400) }
    setTimeout(passo, 75)
  }
  setTimeout(passo, 3400)
}

// o boneco escreve o terminal letra a letra
const blocoTerminal = document.querySelector(".terminal-bloco")
const textoTerminal = blocoTerminal.querySelector(".terminal-texto")
if (!parado) {
  // cada letra fica escondida mas a ocupar o lugar ate ser escrita
  const letras = [...textoTerminal.textContent].map((l) => {
    const s = document.createElement("span")
    s.textContent = l
    s.className = "por-escrever"
    return s
  })
  textoTerminal.replaceChildren(...letras)
  blocoTerminal.classList.add("a-escrever")
  let i = 0
  const teclar = () => {
    if (i > 0) letras[i - 1].className = ""
    if (i === letras.length) {
      blocoTerminal.classList.remove("a-escrever", "a-teclar")
      blocoTerminal.classList.add("acabou")
      return
    }
    letras[i].className = "por-escrever agora"
    // pausa um pouco mais nos simbolos, como quem procura a tecla
    const pausa = /[@:~#]/.test(letras[i].textContent) ? 180 : 0
    i++
    setTimeout(teclar, 70 + Math.random() * 80 + pausa)
  }
  setTimeout(() => { blocoTerminal.classList.add("a-teclar"); teclar() }, 900)
}

// copiar o email
const email = document.querySelector(".rede-email")
const aviso = email.querySelector(".rede-aviso")
const avisoOriginal = aviso.textContent
email.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email.dataset.email)
  } catch {
    location.href = "mailto:" + email.dataset.email
    return
  }
  aviso.textContent = window.lingua === "en" ? "copied!" : "copiado!"
  email.classList.add("copiado")
  setTimeout(() => { aviso.textContent = avisoOriginal; email.classList.remove("copiado") }, 2200)
})

// sem gsap ou com menos movimento fica tudo visivel e quieto
if (temGsap && !parado) {
  gsap.registerPlugin(ScrollTrigger)

  // entrada: o nome sobe linha a linha e a foto aparece a rodar
  // durante a entrada as linhas cortam o nome; depois o brilho volta a aparecer inteiro
  document.body.classList.add("a-entrar")
  gsap.timeline({ defaults: { ease: "power4.out" }, onComplete: () => document.body.classList.remove("a-entrar") })
    .from(".terminal", { y: 20, opacity: 0, duration: 0.7 })
    .from(".digitador", { y: 18, opacity: 0, duration: 0.7 }, 0.1)
    .from(".linha-dentro", { yPercent: 110, duration: 1.1, stagger: 0.12 }, 0.15)
    .from(".digitacao, .hero-resumo, .disponivel, .hero-botoes", { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.55)
    .from(".avatar-foto", { scale: 0.7, opacity: 0, rotate: -12, duration: 1.2 }, 0.3)
    .from(".avatar-orbita", { scale: 0.6, opacity: 0, duration: 1.2 }, 0.45)
    .from(".online", { y: 14, opacity: 0, duration: 0.6 }, 1)
    .from(".cena", { opacity: 0, duration: 1.6, ease: "power2.out" }, 0)

  // a orbita roda sem parar e os icones ficam direitos
  gsap.to(".avatar-orbita", { rotate: 360, duration: 40, ease: "none", repeat: -1 })
  gsap.to(".orbita-ico .ico", { rotate: -360, duration: 40, ease: "none", repeat: -1 })

  // ao sair do inicio o texto e a foto afastam-se
  gsap.to(".hero-texto", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })
  gsap.to(".avatar", { yPercent: 12, scale: 0.92, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })

  // as seccoes aparecem ao descer
  gsap.utils.toArray(".etiqueta").forEach((el) => {
    gsap.from(el, { x: -24, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } })
  })
  ScrollTrigger.batch(".revela", {
    start: "top 88%",
    once: true,
    onEnter: (lote) => gsap.from(lote, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 })
  })
  ScrollTrigger.batch(".tecnologias li", {
    start: "top 92%",
    once: true,
    onEnter: (lote) => gsap.from(lote, { y: 30, opacity: 0, scale: 0.9, duration: 0.6, ease: "back.out(1.6)", stagger: 0.04 })
  })

  // numeros a contar
  document.querySelectorAll("[data-conta]").forEach((el) => {
    const contador = { v: 0 }
    const fim = Number(el.dataset.conta)
    el.textContent = "0"
    gsap.to(contador, {
      v: fim, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
      onUpdate: () => { el.textContent = Math.round(contador.v) }
    })
  })

  // a linha do percurso cresce com o scroll
  const tempo = document.querySelector(".linha-tempo")
  gsap.fromTo(tempo, { "--progresso": 0 }, {
    "--progresso": 1, ease: "none",
    scrollTrigger: { trigger: tempo, start: "top 75%", end: "bottom 60%", scrub: true }
  })

  // faixa de tecnologias que corre e acelera um pouco ao descer
  const trilho = document.querySelector(".faixa-trilho")
  const faixa = gsap.to(trilho, { xPercent: -50, duration: 38, ease: "none", repeat: -1 })
  ScrollTrigger.create({
    trigger: ".faixa",
    onUpdate: (s) => {
      gsap.to(faixa, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 400, 4), duration: 0.2, overwrite: true })
      gsap.to(faixa, { timeScale: 1, duration: 1.2, delay: 0.2, overwrite: false })
    }
  })

  // os projetos empilham-se: o de tras encolhe e escurece quando chega o seguinte
  if (window.innerWidth > 820) {
    const projetos = gsap.utils.toArray(".projeto")
    projetos.forEach((p, i) => {
      const seguinte = projetos[i + 1]
      if (!seguinte) return
      gsap.to(p, {
        scale: 0.92, filter: "brightness(0.55)", ease: "none",
        scrollTrigger: { trigger: seguinte, start: "top bottom", end: "top 30%", scrub: true }
      })
    })
  } else {
    ScrollTrigger.batch(".projeto", {
      start: "top 88%", once: true,
      onEnter: (lote) => gsap.from(lote, { y: 40, opacity: 0, duration: 0.8, ease: "power3.out" })
    })
  }

  // botoes que seguem o rato
  if (comRato) {
    document.querySelectorAll(".magnetico").forEach((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" })
      const y = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" })
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect()
        x((e.clientX - r.left - r.width / 2) * 0.25)
        y((e.clientY - r.top - r.height / 2) * 0.25)
      })
      el.addEventListener("pointerleave", () => { x(0); y(0) })
    })
  }
}
