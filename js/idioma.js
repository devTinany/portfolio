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

  // tecnologias: a faixa que corre e a seccao stack
  const t = (pt, en) => (lingua === "en" ? en : pt)
  const ico = (n) => `<span class="ico" style="-webkit-mask-image:url(img/icones/${n}.svg);mask-image:url(img/icones/${n}.svg)"></span>`

  const faixa = [["nextdotjs", "Next.js"], ["react", "React"], ["typescript", "TypeScript"], ["nodedotjs", "Node.js"],
    ["express", "Express"], ["mysql", "MySQL"], ["tailwindcss", "Tailwind CSS"], ["git", "Git"], ["figma", "Figma"]]
  const volta = faixa.map(([i, n]) => `<span>${ico(i)}${n}</span><b>&#10022;</b>`).join("")
  document.querySelector(".faixa-trilho").innerHTML = volta + volta

  const grupos = [
    { nome: "Frontend", itens: [["nextdotjs", "Next.js"], ["react", "React"], ["typescript", "TypeScript"], ["javascript", "JavaScript"], ["tailwindcss", "Tailwind CSS"], ["html5", "HTML5"], ["css3", "CSS3"]], extra: [] },
    { nome: "Backend", itens: [["nodedotjs", "Node.js"], ["express", "Express"], ["jsonwebtokens", "JWT"], ["brevo", "Brevo"]], extra: [t("APIs REST", "REST APIs"), "bcrypt", t("Envio de emails", "Transactional email")] },
    { nome: t("Base de dados", "Database"), itens: [["mysql", "MySQL"], ["base", "TiDB Cloud"]], extra: [t("Transações", "Transactions"), t("Índices e vistas", "Indexes and views"), t("Cópias de segurança", "Backups")] },
    { nome: t("Ferramentas", "Tools"), itens: [["git", "Git"], ["github", "GitHub"], ["vercel", "Vercel"], ["render", "Render"], ["figma", "Figma"]], extra: [] }
  ]
  document.getElementById("lista-stack").innerHTML = grupos.map((g) => `
    <div class="stack-grupo">
      <h5>${g.nome}</h5>
      <ul>${g.itens.map(([i, n]) => `<li>${ico(i)}<span>${n}</span></li>`).join("")}</ul>
      ${g.extra.length ? `<p class="stack-extra">${g.extra.map((e) => `<span>${e}</span>`).join("")}</p>` : ""}
    </div>`).join("")
})()
