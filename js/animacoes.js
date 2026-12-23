// movimento da pagina com gsap: entrada, scroll, numeros, faixa e botoes
const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const comRato = window.matchMedia("(hover: hover) and (pointer: fine)").matches
const temGsap = !!(window.gsap && window.ScrollTrigger)
// tudo o que mexe no inicio espera que a abertura acabe
const depoisDaAbertura = window.abertura || Promise.resolve()
// com movimento, partes das seccoes ficam escondidas ate o avatar as apresentar
if (temGsap && !parado) document.documentElement.classList.add("com-movimento")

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
    // so depois da abertura, para um carregamento lento nao lhe saltar por cima
    depoisDaAbertura.then(() => gsap.ticker.lagSmoothing(0))
  } else {
    const correr = (t) => { lenis.raf(t); requestAnimationFrame(correr) }
    requestAnimationFrame(correr)
  }
  // durante a abertura a pagina nao desliza
  lenis.stop()
  depoisDaAbertura.then(() => lenis.start())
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

// o inicio so aparece depois de o avatar escrever o caminho
let inicioPronto
const inicioMostrado = new Promise((r) => { inicioPronto = r })
if (!(temGsap && !parado)) inicioPronto()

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
  inicioMostrado.then(() => setTimeout(passo, 2600))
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

// os avatares das seccoes: cada um escreve o seu caminho, apresenta a seccao e fica a falar so dela
const en = window.lingua === "en"
const utilizador = "root@garcianotinany"
const humores = ["alegre", "orgulhoso", "pensar", "entusiasmado", "piscar"]
// [humor, portugues, ingles]
const guiao = {
  inicio: {
    pasta: ["~/inicio", "~/home"],
    entrada: ["Deixa-me apresentar!", "Let me introduce myself!"],
    falas: [
      ["alegre", "Bem-vindo! Fica à vontade.", "Welcome! Make yourself at home."],
      ["piscar", "O da foto sou eu, giro né?", "That's me in the photo. Nice, huh?"],
      ["entusiasmado", "Full stack, de ponta a ponta!", "Full stack, end to end!"],
      ["orgulhoso", "Projetos online, a funcionar.", "Real projects, live online."],
      ["pensar", "Por onde começamos? Desce!", "Where do we start? Scroll down!"],
      ["entusiasmado", "Estou livre para trabalho remoto!", "I'm open to remote work!"]
    ]
  },
  sobre: {
    pasta: ["~/sobre", "~/about"],
    entrada: ["Agora falo de mim!", "Now, all about me!"],
    falas: [
      ["alegre", "Prazer, sou o Garciano!", "Nice to meet you, I'm Garciano!"],
      ["entusiasmado", "Front e back? Faço os dois!", "Front and back? I do both!"],
      ["orgulhoso", "198 testes, zero falhas.", "198 tests, zero failures."],
      ["pensar", "Primeiro percebo, depois programo.", "I understand first, then I code."],
      ["orgulhoso", "119 rotas e 28 tabelas, ufa!", "119 routes and 28 tables, phew!"],
      ["alegre", "Café é o meu combustível.", "Coffee is my fuel."],
      ["piscar", "Equipa remota? Estou pronto.", "Remote team? I'm ready."]
    ]
  },
  tecnologias: {
    pasta: ["~/tecnologias", "~/stack"],
    entrada: ["Olha as minhas ferramentas!", "Check out my toolbox!"],
    falas: [
      ["entusiasmado", "Next.js e React? Adoro!", "Next.js and React? Love them!"],
      ["orgulhoso", "Node.js e Express na API.", "Node.js and Express for the API."],
      ["pensar", "MySQL guarda tudo certinho.", "MySQL keeps everything in order."],
      ["alegre", "Com Docker corre em qualquer lado!", "With Docker it runs anywhere!"],
      ["piscar", "O Git guarda cada passo meu.", "Git remembers every step I take."],
      ["entusiasmado", "Tailwind deixa tudo bonito!", "Tailwind makes it all look good!"]
    ]
  },
  percurso: {
    pasta: ["~/percurso", "~/journey"],
    entrada: ["Vem ver o meu caminho!", "Come see my journey!"],
    falas: [
      ["alegre", "Tudo começou em junho!", "It all started in June!"],
      ["pensar", "Cada erro foi uma lição.", "Every bug was a lesson."],
      ["orgulhoso", "Do zero à versão 1.0!", "From zero to version 1.0!"],
      ["entusiasmado", "198 testes em seis meses!", "198 tests in six months!"],
      ["piscar", "O próximo passo? A tua equipa.", "The next step? Your team."]
    ]
  },
  projetos: {
    pasta: ["~/projetos", "~/projects"],
    entrada: ["Vê o que eu construí!", "Look what I built!"],
    falas: [
      ["entusiasmado", "Experimenta o Tinany Market!", "Try Tinany Market!"],
      ["alegre", "Há conta de visita, entra!", "There's a guest account, go in!"],
      ["orgulhoso", "119 rotas, todas documentadas.", "119 routes, all documented."],
      ["pensar", "Nenhuma venda grava duas vezes.", "No sale is ever saved twice."],
      ["piscar", "Gostas de animes? Vê o terceiro!", "Like anime? Check the third one!"],
      ["orgulhoso", "Tudo online, tudo a funcionar.", "All online, all working."]
    ]
  },
  contacto: {
    pasta: ["~/contacto", "~/contact"],
    entrada: ["Vamos conversar?", "Shall we talk?"],
    falas: [
      ["alegre", "Respondo no mesmo dia!", "I reply the same day!"],
      ["piscar", "Carrega no email e fica copiado.", "Click the email, it gets copied."],
      ["entusiasmado", "Bora construir algo juntos!", "Let's build something together!"],
      ["pensar", "Tens uma vaga remota? Fala comigo.", "Got a remote role? Talk to me."],
      ["orgulhoso", "LinkedIn e GitHub aqui em baixo.", "LinkedIn and GitHub right below."]
    ]
  }
}

// o avatar do sobre e o modelo; as outras seccoes recebem uma copia com ids proprios
const modelo = document.querySelector("#sobre .so-avatar")
let copias = 0
const avatares = [...document.querySelectorAll(".conversa[data-seccao]")].map((caixa) => {
  const seccao = caixa.dataset.seccao
  const g = guiao[seccao]
  const lugar = caixa.querySelector(".conversa-avatar")
  let svg = lugar.querySelector(".so-avatar")
  if (!svg) {
    copias++
    lugar.insertAdjacentHTML("afterbegin", modelo.outerHTML
      .replace(/id="(so-[\w-]+)"/g, `id="$1-${copias}"`)
      .replace(/url\(#(so-[\w-]+)\)/g, `url(#$1-${copias})`))
    svg = lugar.querySelector(".so-avatar")
  }
  let balao = lugar.querySelector(".balao")
  if (!balao) {
    balao = document.createElement("p")
    balao.className = "balao"
    lugar.append(balao)
  }

  // o caminho com uma cor por parte, escrito por pedacos inteiros
  const partes = [[utilizador, "ab-utilizador"], [":", "ab-sinal"], [g.pasta[en ? 1 : 0], "ab-pasta"], ["#", "ab-cardinal"]]
  const pedacos = partes.map(([t, classe]) => {
    const s = document.createElement("span")
    s.className = classe
    return [s, t]
  })
  caixa.querySelector(".conversa-texto").replaceChildren(...pedacos.map(([s]) => s))
  const total = partes.reduce((n, [t]) => n + t.length, 0)
  const escreverAte = (n) => {
    let resto = n
    for (const [s, t] of pedacos) {
      s.textContent = t.slice(0, Math.max(0, Math.min(t.length, resto)))
      resto -= t.length
    }
  }

  // a cara anterior sai sempre antes de entrar a nova
  const mudarHumor = (humor) => {
    humores.forEach((h) => svg.classList.remove("humor-" + h))
    if (humor) svg.classList.add("humor-" + humor)
  }
  const falar = (texto, humor) => {
    mudarHumor(humor)
    balao.textContent = texto
    balao.classList.add("visivel")
  }
  const calar = () => {
    balao.classList.remove("visivel")
    mudarHumor(null)
  }
  // sem animacoes o caminho aparece logo escrito
  if (!(temGsap && !parado)) escreverAte(total)
  return {
    caixa, seccao, svg, falar, calar, escreverAte, total,
    entrada: g.entrada[en ? 1 : 0],
    falas: g.falas.map(([humor, pt, ing]) => [humor, en ? ing : pt])
  }
})

// sem gsap ou com menos movimento fica tudo visivel e quieto
if (temGsap && !parado) {
  gsap.registerPlugin(ScrollTrigger)

  // entrada: o nome sobe linha a linha e a foto aparece a rodar
  // durante a entrada as linhas cortam o nome; depois o brilho volta a aparecer inteiro
  document.body.classList.add("a-entrar")
  const entrada = gsap.timeline({ paused: true, defaults: { ease: "power4.out" }, onComplete: () => document.body.classList.remove("a-entrar") })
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
  gsap.utils.toArray(".etiqueta:not(.espera)").forEach((el) => {
    gsap.from(el, { x: -24, opacity: 0, duration: 0.7, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } })
  })
  ScrollTrigger.batch(".revela", {
    start: "top 88%",
    once: true,
    onEnter: (lote) => gsap.from(lote, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 })
  })
  // numeros a contar
  // os do sobre so contam quando o avatar mostra a seccao
  const contar = (el, comScroll) => {
    const contador = { v: 0 }
    el.textContent = "0"
    gsap.to(contador, {
      v: Number(el.dataset.conta), duration: 1.8, ease: "power2.out",
      scrollTrigger: comScroll ? { trigger: el, start: "top 90%", once: true } : undefined,
      onUpdate: () => { el.textContent = Math.round(contador.v) }
    })
  }
  document.querySelectorAll("[data-conta]").forEach((el) => { if (!el.closest("#sobre")) contar(el, true) })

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

  // cada avatar: diz a frase de entrada enquanto escreve o caminho, mostra a seccao,
  // troca o portatil pelo cafe e fica a falar dela, com uma cara para cada frase
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms))
  // tempo para ler a frase de uma vez, sem cansar
  const tempoDe = (texto) => Math.min(3200, Math.max(2000, 900 + texto.length * 60))
  // o que cada seccao faz quando aparece, alem de mostrar o que estava escondido
  const aoMostrar = {
    inicio: () => { entrada.play(); inicioPronto() },
    sobre: () => document.querySelectorAll("#sobre [data-conta]").forEach((el) => contar(el, false)),
    tecnologias: () => gsap.fromTo(".tecnologias li", { y: 30, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)", stagger: 0.04, clearProps: "transform" })
  }
  document.querySelectorAll("#sobre [data-conta]").forEach((el) => { el.textContent = "0" })

  avatares.forEach((a) => {
    const esperas = gsap.utils.toArray(document.getElementById(a.seccao).querySelectorAll(".espera"))
    const cafe = a.svg.querySelector(".so-cafe")
    const portatil = a.svg.querySelector(".so-portatil")
    gsap.set(esperas, { y: 30 })
    gsap.set(cafe, { opacity: 0, y: 30 })
    gsap.set(a.caixa, { opacity: 0, y: 16 })
    let visivel = false, pronto = false, aConversar = false, vez = 0

    const beber = () => {
      a.svg.classList.add("a-beber")
      return gsap.timeline()
        .to(cafe, { x: -28, y: -18, rotate: -10, transformOrigin: "50% 100%", duration: 0.45, ease: "power2.inOut" })
        .call(() => a.svg.classList.remove("a-beber"), null, 1.0)
        .to(cafe, { x: 0, y: 0, rotate: 0, duration: 0.45, ease: "power2.inOut" }, 1.0)
    }

    const conversar = async () => {
      if (aConversar || !pronto) return
      aConversar = true
      while (visivel) {
        const [humor, texto] = a.falas[vez++ % a.falas.length]
        a.falar(texto, humor)
        await esperar(tempoDe(texto))
        a.calar()
        await esperar(250)
        if (!visivel) break
        await beber()
        await esperar(350)
      }
      aConversar = false
    }

    const apresentar = async () => {
      await gsap.to(a.caixa, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" })
      // a frase fica no balao enquanto ele escreve
      a.falar(a.entrada, "alegre")
      await esperar(300)
      a.svg.classList.add("so-teclar")
      for (let n = 1; n <= a.total; n++) {
        a.escreverAte(n)
        await esperar(55 + (n % 4 === 0 ? 35 : 0))
      }
      a.svg.classList.remove("so-teclar")
      await esperar(400)
      a.calar()
      gsap.to(esperas, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" })
      aoMostrar[a.seccao]?.()
      gsap.to(portatil, { y: 50, opacity: 0, duration: 0.45, ease: "power2.in" })
      await gsap.to(cafe, { opacity: 1, y: 0, duration: 0.5, delay: 0.3, ease: "back.out(1.6)" })
      pronto = true
      await esperar(400)
      conversar()
    }

    let apresentado = false
    const comecar = () => {
      if (!apresentado) { apresentado = true; depoisDaAbertura.then(apresentar) } else conversar()
    }
    const vigia = ScrollTrigger.create({
      trigger: "#" + a.seccao, start: "top 65%", end: "bottom 25%",
      onToggle: (s) => {
        visivel = s.isActive
        if (visivel) comecar()
      }
    })
    // a seccao que ja esta no ecra quando a abertura acaba tambem comeca
    depoisDaAbertura.then(() => { if (vigia.isActive) { visivel = true; comecar() } })
  })

}
