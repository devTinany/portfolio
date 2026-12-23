// abertura: o avatar toma cafe, um portatil cai-lhe na cabeca, tem uma ideia e escreve o terminal
// as outras animacoes esperam por window.abertura antes de comecar
(function () {
  const caixa = document.querySelector(".abertura")
  const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  let acabar
  window.abertura = new Promise((r) => { acabar = r })

  // sem gsap ou com menos movimento a pagina abre logo
  if (!caixa || parado || !window.gsap) {
    caixa?.remove()
    acabar()
    return
  }
  document.documentElement.classList.add("a-abrir")
  window.scrollTo(0, 0)

  // o texto do terminal, com uma cor por parte; escreve-se por pedacos inteiros para nunca ficar com buracos
  const en = window.lingua === "en"
  const texto = caixa.querySelector(".ab-texto")
  const partes = [["root@garcianotinany", "ab-utilizador"], [":", "ab-sinal"], ["~/portfolio", "ab-pasta"], ["#", "ab-cardinal"]]
  const pedacos = partes.map(([t, classe]) => {
    const s = document.createElement("span")
    s.className = classe
    return [s, t]
  })
  texto.replaceChildren(...pedacos.map(([s]) => s))
  const total = partes.reduce((n, [t]) => n + t.length, 0)
  const escreverAte = (n) => {
    let resto = n
    for (const [s, t] of pedacos) {
      s.textContent = t.slice(0, Math.max(0, Math.min(t.length, resto)))
      resto -= t.length
    }
  }
  const balao = caixa.querySelector(".ab-balao")
  const dizer = (texto) => { balao.textContent = texto; balao.classList.add("visivel") }
  const calar = () => balao.classList.remove("visivel")

  const palco = caixa.querySelector(".ab-palco")
  const q = (s) => palco.querySelectorAll(s)
  const cafe = [q(".ab-caneca"), q(".ab-cafe-vapor")]

  // posicoes iniciais: o portatil esta no ceu e a mao direita segura a caneca
  gsap.set(q(".ab-aberto"), { opacity: 0, scaleY: 0, transformOrigin: "50% 100%" })
  gsap.set(q(".ab-fechado"), { y: -460 })
  gsap.set(q(".ab-palpebra"), { transformOrigin: "50% 0%" })
  gsap.set(q(".ab-mao-e"), { y: 60, opacity: 0 })
  gsap.set(cafe, { y: 22 })
  gsap.set(q(".ab-mao-d"), { y: 60, opacity: 0 })
  gsap.set(q(".ab-corpo"), { transformOrigin: "50% 100%" })
  gsap.set([q(".ab-estrelas"), q(".ab-pergunta"), q(".ab-lampada")], { transformOrigin: "50% 50%" })

  caixa.classList.add("pronta")

  let saiu = false
  const sair = () => {
    if (saiu) return
    saiu = true
    tl.kill()
    acabar()
    // transicao: a cena encolhe e um circulo fecha-se sobre ela e mostra a pagina
    gsap.timeline({ onComplete: () => { caixa.remove(); document.documentElement.classList.remove("a-abrir") } })
      .to(caixa.querySelector(".ab-janela"), { y: -16, opacity: 0, duration: 0.4, ease: "power2.in" }, 0)
      .to(caixa.querySelector(".ab-cena"), { scale: 0.7, opacity: 0, duration: 0.5, ease: "power2.in" }, 0)
      .fromTo(caixa, { clipPath: "circle(150% at 50% 55%)" }, { clipPath: "circle(0% at 50% 55%)", duration: 1, ease: "power3.inOut" }, 0.15)
  }

  const tl = gsap.timeline({ id: "abertura", paused: true, onComplete: sair })
  tl
    // aparece a tomar cafe, de olhos fechados
    .from(palco, { opacity: 0, y: 24, duration: 0.6, ease: "power2.out" })
    .to(q(".ab-cafe-vapor"), { opacity: 1, duration: 0.4 }, 0.3)
    .to(cafe, { x: -26, y: 8, duration: 0.5, ease: "power2.out" }, 0.5)
    .to(q(".ab-caneca"), { rotate: -12, transformOrigin: "50% 100%", duration: 0.5 }, 0.5)
    .call(() => palco.classList.add("a-beber"), null, 0.7)
    .to(cafe, { x: 0, y: 22, duration: 0.45, ease: "power2.inOut" }, 1.6)
    .to(q(".ab-caneca"), { rotate: 0, duration: 0.45 }, 1.6)
    .call(() => palco.classList.remove("a-beber"), null, 1.65)

    // o portatil cai do ceu em cima da cabeca
    .to(q(".ab-fechado"), { y: 0, duration: 0.55, ease: "power2.in" }, 2.1)
    .to(q(".ab-corpo"), { scaleY: 0.88, duration: 0.08, yoyo: true, repeat: 1 }, 2.65)
    .to(q(".ab-palpebra"), { scaleY: 0.5, duration: 0.1 }, 2.65)
    .fromTo(q(".ab-estrelas"), { opacity: 0, scale: 0.3, rotate: -40 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.35, ease: "back.out(2)" }, 2.65)
    .to(q(".ab-estrelas"), { opacity: 0, rotate: 30, duration: 0.4 }, 3.5)
    .to(cafe, { y: 170, rotate: 50, opacity: 0, duration: 0.7, ease: "power2.in" }, 2.7)
    // ressalta e cai a frente dele
    .to(q(".ab-fechado"), { y: -38, x: 34, rotate: 25, duration: 0.3, ease: "power1.out" }, 2.65)
    .to(q(".ab-fechado"), { y: 118, x: 0, rotate: 0, duration: 0.7, ease: "bounce.out" }, 2.95)
    // queixa-se da pancada
    .call(() => dizer(en ? "I just wanted my coffee in peace..." : "Só queria um café em paz..."), null, 2.95)
    .call(calar, null, 4.4)

    // coca a cabeca sem perceber nada
    .to(q(".ab-palpebra"), { scaleY: 1, duration: 0.2 }, 3.6)
    .to(q(".ab-mao-e"), { x: 14, y: -100, opacity: 1, duration: 0.4, ease: "power2.out" }, 3.7)
    .to(q(".ab-mao-e"), { rotate: 14, x: 18, duration: 0.12, yoyo: true, repeat: 9, ease: "sine.inOut", transformOrigin: "50% 50%" }, 4.1)
    .to(q(".ab-pupila"), { x: 2, y: -2, duration: 0.3 }, 3.8)
    .fromTo(q(".ab-pergunta"), { opacity: 0, scale: 0, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: "back.out(2.5)" }, 4.5)
    .to(q(".ab-pergunta"), { rotate: 10, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 4.9)

    // olha para o portatil e tem uma ideia
    .to(q(".ab-pergunta"), { opacity: 0, scale: 0.6, duration: 0.25 }, 5.4)
    .to(q(".ab-mao-e"), { x: 0, y: 60, opacity: 0, rotate: 0, duration: 0.4, ease: "power2.in" }, 5.4)
    .to(q(".ab-pupila"), { x: 0, y: 2, duration: 0.35 }, 5.5)
    .fromTo(q(".ab-lampada"), { opacity: 0, scale: 0.3, y: 12 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(2)" }, 5.9)
    .to(q(".ab-lampada"), { opacity: 0.45, duration: 0.07, yoyo: true, repeat: 3 }, 6.35)
    .to(q(".ab-palpebra"), { scaleY: 0.55, duration: 0.2 }, 5.9)
    // tem a ideia e decide aproveitar o portatil
    .call(() => dizer(en ? "Well, since it's here... let's code!" : "Já que caiu... vamos programar!"), null, 6.1)
    .call(calar, null, 7.9)

    // pega no portatil, abre-o e comeca a escrever
    .to(q(".ab-lampada"), { opacity: 0, y: -10, duration: 0.35 }, 6.9)
    .to(q(".ab-fechado"), { opacity: 0, duration: 0.2 }, 7.0)
    .to(q(".ab-aberto"), { opacity: 1, scaleY: 1, duration: 0.45, ease: "back.out(1.6)" }, 7.0)
    .to(q(".ab-mao-d"), { y: 0, opacity: 1, duration: 0.35 }, 7.05)
    .to(q(".ab-mao-e"), { x: 0, y: 0, opacity: 1, duration: 0.35 }, 7.05)
    .to(q(".ab-palpebra"), { scaleY: 1, duration: 0.2 }, 7.1)
    .to(caixa.querySelector(".ab-janela"), { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, 7.1)
    .call(() => palco.classList.add("ab-teclar"), null, 7.45)

  // cada letra aparece enquanto ele tecla
  let tempo = 7.5
  for (let n = 1; n <= total; n++) {
    tl.call(escreverAte, [n], tempo)
    tempo += 0.065 + (n % 4 === 0 ? 0.04 : 0)
  }
  tl.call(() => palco.classList.remove("ab-teclar"), null, tempo)
    // acaba e olha para quem esta a ver
    .to(q(".ab-pupila"), { y: -2.5, duration: 0.3 }, tempo + 0.1)
    .to({}, { duration: 0.8 }, tempo + 0.1)

  gsap.set(caixa.querySelector(".ab-janela"), { y: 10 })

  // comeca quando a pagina acabar de carregar, ou ao fim de 3 segundos no maximo
  let comecou = false
  const comecar = () => { if (!comecou && !saiu) { comecou = true; tl.play() } }
  if (document.readyState === "complete") setTimeout(comecar, 200)
  else window.addEventListener("load", () => setTimeout(comecar, 200))
  setTimeout(comecar, 3000)

  // quem nao quiser esperar pode saltar
  caixa.querySelector(".ab-saltar").addEventListener("click", sair)
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") sair() })
})()
