// Cartão do Pokémon: HTML, painel de status e comportamento dos botões.
import { TIPOS, STATS, STAT_MAX, IMG } from "./config.js";
import { resolver, tiposDe } from "./dados.js";

const cor = (slug) => TIPOS.find((t) => t.slug === slug)?.cor ?? "#888";
export const label = (slug) => TIPOS.find((t) => t.slug === slug)?.label ?? slug;

// Estado por cartão: id da espécie -> { variantes, atual, shiny, painelPronto }
const estados = new Map();

// ---------- Partes do HTML ----------
const badges = (tipos) =>
  tipos.map((t) => `<span class="badge" style="background:${cor(t)}">${label(t)}</span>`).join("");

function painelStatus(d) {
  if (!d.stats) return '<p class="aviso-status">Sem dados de status.</p>';
  const total = d.stats.reduce((a, b) => a + b, 0);
  const linhas = STATS.map((s, i) => {
    const v = d.stats[i];
    const pct = Math.min(100, Math.round((v / STAT_MAX) * 100));
    return `<div class="stat">
        <dt>${s.label}</dt><dd>${v}</dd>
        <span class="barra-stat" aria-hidden="true"><i style="width:${pct}%"></i></span>
      </div>`;
  }).join("");

  const chips = (d.habilidades ?? []).map((h) => `<li class="chip">${h}</li>`).join("");
  const oculta = d.habilidadeOculta
    ? `<li class="chip oculta" title="Habilidade oculta">${d.habilidadeOculta} <small>oculta</small></li>`
    : "";
  const habilidades = chips || oculta
    ? `<h3>Habilidades</h3><ul class="habilidades">${chips}${oculta}</ul>`
    : "";

  return `<dl class="stats">${linhas}
      <div class="stat total"><dt>Total</dt><dd>${total}</dd><span></span></div>
    </dl>${habilidades}`;
}

export function criarCard(p) {
  const variantes = [{ ...p, nome: "Normal" }, ...(p.formas ?? [])];
  estados.set(p.id, { variantes, atual: 0, shiny: false, painelPronto: false });
  const botaoForma = p.formas?.length
    ? `<button type="button" class="forma-btn" aria-label="Alternar forma de ${p.nome}">
         ↻ <span class="forma-nome">Normal</span> <small>1/${variantes.length}</small></button>`
    : "";
  return `
    <article class="card" data-id="${p.id}" data-nome="${p.nome}" style="--cor:${cor(p.tipo)}">
      <img src="${IMG(p.id)}" alt="${p.nome}" loading="lazy" width="200" height="200">
      <h2><small>#${String(p.id).padStart(3, "0")}</small> ${p.nome}</h2>
      <div class="tipos" aria-live="polite">${badges(tiposDe(p))}</div>
      <div class="info">
        ${p.descricao ? `<p class="descricao">${p.descricao}</p>` : ""}
        <section class="status" id="status-${p.id}" hidden></section>
      </div>
      <div class="acoes">
        ${botaoForma}
        <button type="button" class="shiny-btn" aria-pressed="false"
          aria-label="Ver versão shiny de ${p.nome}">✨ Shiny</button>
        <button type="button" class="status-btn" aria-expanded="false" aria-controls="status-${p.id}"
          aria-label="Mostrar status e habilidades de ${p.nome}">📊 Status</button>
      </div>
    </article>`;
}

// ---------- Atualização ----------
// Mostra a variante atual (forma + shiny) no cartão
function atualizarCard(card, est, dados) {
  const v = est.variantes[est.atual];
  const temShiny = !!dados.imagemShiny;
  if (!temShiny) est.shiny = false; // forma sem versão shiny: volta ao normal

  const img = card.querySelector("img");
  img.classList.add("trocando");
  img.onload = img.onerror = () => img.classList.remove("trocando");
  img.src = est.shiny ? dados.imagemShiny : dados.imagem;
  img.alt = `${card.dataset.nome} (${v.nome}${est.shiny ? ", shiny" : ""})`;

  card.querySelector(".tipos").innerHTML = badges(dados.tipos);
  card.style.setProperty("--cor", cor(dados.tipos[0]));
  card.querySelector(".status").innerHTML = painelStatus(dados);
  est.painelPronto = true;

  const forma = card.querySelector(".forma-btn");
  if (forma) {
    forma.querySelector(".forma-nome").textContent = v.nome;
    forma.querySelector("small").textContent = `${est.atual + 1}/${est.variantes.length}`;
  }
  const sh = card.querySelector(".shiny-btn");
  sh.setAttribute("aria-pressed", String(est.shiny));
  sh.classList.toggle("ativo", est.shiny);
  sh.disabled = !temShiny;
  sh.title = temShiny ? "" : "Esta forma não tem versão shiny";
}

// ---------- Botões ----------
// Alterna entre o texto da Pokédex e o painel de status/habilidades (no mesmo lugar do cartão)
async function alternarStatus(btn, card, est) {
  const painel = card.querySelector(".status");
  const descricao = card.querySelector(".descricao");
  const nome = card.dataset.nome;
  const abrir = painel.hidden;

  painel.hidden = !abrir;
  if (descricao) descricao.hidden = abrir;
  btn.setAttribute("aria-expanded", String(abrir));
  btn.textContent = abrir ? "📖 Descrição" : "📊 Status";
  btn.setAttribute("aria-label", abrir
    ? `Mostrar a descrição de ${nome}`
    : `Mostrar status e habilidades de ${nome}`);

  if (abrir && !est.painelPronto) {
    painel.innerHTML = '<p class="aviso-status">Carregando…</p>';
    try {
      painel.innerHTML = painelStatus(await resolver(est.variantes[est.atual]));
      est.painelPronto = true;
    } catch (err) {
      console.error(err);
      painel.innerHTML = '<p class="aviso-status erro">Não foi possível carregar os status.</p>';
    }
  }
}

async function trocarVariante(btn, card, est) {
  const anterior = { atual: est.atual, shiny: est.shiny };
  if (btn.classList.contains("forma-btn")) est.atual = (est.atual + 1) % est.variantes.length;
  else est.shiny = !est.shiny;

  btn.disabled = true;
  try {
    atualizarCard(card, est, await resolver(est.variantes[est.atual]));
  } catch (err) {
    console.error(err);
    Object.assign(est, anterior); // desfaz se a API falhar
  } finally {
    if (btn.classList.contains("forma-btn")) btn.disabled = false;
    else btn.disabled = btn.title !== "";
  }
}

// Um único listener cuida dos botões de todos os cartões (delegação de eventos)
export function ligarEventos(container) {
  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".forma-btn, .shiny-btn, .status-btn");
    if (!btn) return;
    const card = btn.closest(".card");
    const est = estados.get(Number(card.dataset.id));
    if (btn.classList.contains("status-btn")) alternarStatus(btn, card, est);
    else trocarVariante(btn, card, est);
  });
}