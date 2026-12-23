// lingua da pagina: portugues no html, ingles nos atributos data-en
(function () {
  const pedido = new URLSearchParams(location.search).get("lang")
  let guardado = null
  try { guardado = localStorage.getItem("lingua") } catch {}

  let lingua = pedido === "en" || pedido === "pt" ? pedido : guardado
  if (!lingua) lingua = (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en"
  try { localStorage.setItem("lingua", lingua) } catch {}

  window.lingua = lingua
  document.documentElement.lang = lingua
  document.documentElement.classList.add("lingua-" + lingua)

  if (lingua === "en") {
    document.title = "Garciano Tinany | Full Stack Developer"
    document.querySelector('meta[name="description"]').content =
      "Garciano Tinany, full stack developer based in Angola. Complete web systems with Next.js, React, Node.js and MySQL."
    document.querySelectorAll("[data-en]").forEach((el) => { el.innerHTML = el.dataset.en })
    // imagens dos projetos com o texto em ingles
    document.querySelectorAll("[data-en-src]").forEach((el) => { el.src = el.dataset.enSrc })
    document.querySelectorAll("[data-en-alt]").forEach((el) => { el.alt = el.dataset.enAlt })
    document.querySelectorAll("[data-en-aria]").forEach((el) => { el.setAttribute("aria-label", el.dataset.enAria) })
  }

  // troca e volta a abrir a pagina na mesma lingua
  document.querySelector(".idioma").addEventListener("click", () => {
    try { localStorage.setItem("lingua", lingua === "pt" ? "en" : "pt") } catch {}
    const url = new URL(location.href)
    url.searchParams.set("lang", lingua === "pt" ? "en" : "pt")
    url.hash = ""
    location.href = url.toString()
  })

  // tecnologias com a cor de cada marca: a faixa que corre e os cartoes
  const tecnologias = [
    ["nextdotjs", "Next.js", "#FFFFFF"], ["react", "React", "#61DAFB"], ["typescript", "TypeScript", "#3178C6"],
    ["javascript", "JavaScript", "#F7DF1E"], ["nodedotjs", "Node.js", "#5FA04E"], ["express", "Express", "#FFFFFF"],
    ["mysql", "MySQL", "#5B9BD5"], ["tailwindcss", "Tailwind CSS", "#06B6D4"], ["docker", "Docker", "#2496ED"],
    ["html5", "HTML5", "#E34F26"], ["css3", "CSS3", "#1572B6"], ["git", "Git", "#F05032"],
    ["github", "GitHub", "#FFFFFF"], ["figma", "Figma", "#F24E1E"]
  ]
  const ico = (i, cor) => `<span class="ico" style="background:${cor};-webkit-mask-image:url(img/icones/${i}.svg);mask-image:url(img/icones/${i}.svg)"></span>`
  const volta = tecnologias.map(([i, nome, cor]) => `<span>${ico(i, cor)}${nome}</span>`).join("")
  document.querySelector(".faixa-trilho").innerHTML = volta + volta
  document.getElementById("lista-tec").innerHTML = tecnologias.map(([i, nome, cor]) => `<li>${ico(i, cor)}${nome}</li>`).join("")
})()
