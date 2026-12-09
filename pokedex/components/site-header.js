import { TIPOS } from "../js/config.js";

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
        <a class="logo" href="index.html">Pokédex</a>
        <nav aria-label="Principal">
          <a href="index.html" ${noInicio ? 'aria-current="page"' : ""}>Início</a>
          ${links}
        </nav>
      </header>`;
  }
}
customElements.define("site-header", SiteHeader);
