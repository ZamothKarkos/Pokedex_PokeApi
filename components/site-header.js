import { TIPOS } from "../js/config.js";

const POKEBOLA = `
  <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="21" fill="#fff" stroke="currentColor" stroke-width="3"/>
    <path d="M3 24a21 21 0 0 1 42 0z" fill="#e3350d" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
    <line x1="3" y1="24" x2="45" y2="24" stroke="currentColor" stroke-width="3"/>
    <circle cx="24" cy="24" r="7" fill="#fff" stroke="currentColor" stroke-width="3"/>
    <circle cx="24" cy="24" r="2.5" fill="currentColor"/>
  </svg>`;

// ---------- Tema (claro com fundo animado / escuro) ----------
const CHAVE_TEMA = "pokedex-tema";

function temaInicial() {
  try {
    const salvo = localStorage.getItem(CHAVE_TEMA);
    if (salvo === "claro" || salvo === "escuro") return salvo;
  } catch {}
  return matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro";
}

function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
}
aplicarTema(temaInicial()); // roda assim que o módulo carrega

class SiteHeader extends HTMLElement {
  connectedCallback() {
    const params = new URLSearchParams(location.search);
    const atual = params.get("tipo");
    const noInicio = !atual;

    const links = TIPOS.map(
      (t) => `<a href="tipo.html?tipo=${t.slug}" ${t.slug === atual ? 'aria-current="page"' : ""}
                 style="--cor:${t.cor}">${t.label}</a>`
    ).join("");

    this.innerHTML = `
      <header class="site-header">
        <div class="barra">
          <a class="logo" href="index.html">Pokédex</a>
          <div class="controles">
            <button type="button" class="tema-toggle"></button>
            <button type="button" class="menu-toggle" aria-expanded="false"
                    aria-controls="menu-tipos" aria-label="Abrir menu de tipos">
              ${POKEBOLA}
            </button>
          </div>
        </div>
        <nav id="menu-tipos" aria-label="Principal" hidden>
          <a href="index.html" ${noInicio ? 'aria-current="page"' : ""}>Início</a>
          ${links}
        </nav>
      </header>`;

    const temaBtn = this.querySelector(".tema-toggle");
    const mostrarTema = () => {
      const escuro = document.documentElement.dataset.tema === "escuro";
      temaBtn.textContent = escuro ? "☀️" : "🌙";
      temaBtn.setAttribute("aria-label", escuro ? "Ativar fundo claro" : "Ativar fundo escuro");
      temaBtn.title = temaBtn.getAttribute("aria-label");
    };
    temaBtn.addEventListener("click", () => {
      const novo = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro";
      aplicarTema(novo);
      try { localStorage.setItem(CHAVE_TEMA, novo); } catch {}
      mostrarTema();
    });
    mostrarTema();

    const botao = this.querySelector(".menu-toggle");
    const menu = this.querySelector("#menu-tipos");

    const alternar = (abrir) => {
      menu.hidden = !abrir;
      botao.setAttribute("aria-expanded", String(abrir));
      botao.setAttribute("aria-label", abrir ? "Fechar menu de tipos" : "Abrir menu de tipos");
    };

    botao.addEventListener("click", () => alternar(menu.hidden));

    // Esc fecha o menu e devolve o foco ao botão
    this.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menu.hidden) {
        alternar(false);
        botao.focus();
      }
    });
  }
}
customElements.define("site-header", SiteHeader);