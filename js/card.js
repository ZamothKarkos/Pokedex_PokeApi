// Cartão do Pokémon: HTML (tipos, habilidades, botões, texto da Pokédex, status) e botões.
import { TIPOS, STATS, STAT_MAX, IMG } from "./config.js";
import { resolver, dadosDoJson, tiposDe } from "./dados.js";

const cor = (slug) => TIPOS.find((t) => t.slug === slug)?.cor ?? "#888";
export const label = (slug) => TIPOS.find((t) => t.slug === slug)?.label ?? slug;

// Estado por cartão: id da espécie -> { variantes, atual, shiny }
const estados = new Map();

// ---------- Partes do HTML ----------
const badges = (tipos) =>
  tipos.map((t) => `<span class="badge" style="background:${cor(t)}">${label(t)}</span>`).join("");

// Habilidades sempre lado a lado, numa única linha. A fonte é reduzida (via CSS, usando
// a variável --em) conforme o tamanho total dos nomes, para tudo caber na largura do cartão.
const LARGURA_CHAR = 0.6;  // largura média de um caractere, em "em"
const EXTRA_CHIP = 0.85;   // padding + borda de cada etiqueta, em "em"
const ESPACO = 0.35;       // espaço entre etiquetas, em "em"

function painelHabilidades(d) {
  const normais = d.habilidades ?? [];
  const oculta = d.habilidadeOculta;
  const nomes = [...normais, ...(oculta ? [oculta] : [])];
  if (!nomes.length) return '<p class="aviso-status">Sem habilidades registradas.</p>';

  const em = nomes.reduce((t, n) => t + n.length * LARGURA_CHAR + EXTRA_CHIP, 0)
           + ESPACO * (nomes.length - 1);
  const chips = normais.map((h) => `<li class="chip">${h}</li>`).join("");
  const chipOculta = oculta
    ? `<li class="chip oculta" title="Habilidade oculta">${oculta}<span class="sr"> (oculta)</span></li>`
    : "";
  const legenda = oculta ? ' <small>(tracejada = oculta)</small>' : "";
  return `<h3>Habilidades${legenda}</h3>
    <ul class="habilidades" style="--em:${em.toFixed(2)}">${chips}${chipOculta}</ul>`;
}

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
  return `<h3>Status base</h3><dl class="stats">${linhas}
      <div class="stat total"><dt>Total</dt><dd>${total}</dd><span></span></div>
    </dl>`;
}

export function criarCard(p) {
  const variantes = [{ ...p, nome: "Normal" }, ...(p.formas ?? [])];
  const dados = dadosDoJson(p);
  estados.set(p.id, { variantes, atual: 0, shiny: false });
  const botaoForma = p.formas?.length
    ? `<button type="button" class="forma-btn" aria-label="Alternar forma de ${p.nome}">
         ↻ <span class="forma-nome">Normal</span> <small>1/${variantes.length}</small></button>`
    : "";
  return `
    <article class="card" data-id="${p.id}" data-nome="${p.nome}" style="--cor:${cor(p.tipo)}">
      <img src="${IMG(p.id)}" alt="${p.nome}" loading="lazy" width="200" height="200">
      <h2><small>#${String(p.id).padStart(3, "0")}</small> ${p.nome}</h2>
      <div class="tipos" aria-live="polite">${badges(tiposDe(p))}</div>
      <section class="hab" aria-label="Habilidades de ${p.nome}">${painelHabilidades(dados)}</section>
      <div class="acoes">
        ${botaoForma}
        <button type="button" class="shiny-btn" aria-pressed="false"
          aria-label="Ver versão shiny de ${p.nome}">✨ Shiny</button>
      </div>
      <p class="descricao">${p.descricao ?? ""}</p>
      <section class="status" aria-label="Status base de ${p.nome}">${painelStatus(dados)}</section>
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
  card.querySelector(".hab").innerHTML = painelHabilidades(dados);
  card.querySelector(".status").innerHTML = painelStatus(dados);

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

// Um único listener cuida dos botões ↻ e ✨ de todos os cartões (delegação de eventos)
export function ligarEventos(container) {
  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".forma-btn, .shiny-btn");
    if (!btn) return;
    const card = btn.closest(".card");
    const est = estados.get(Number(card.dataset.id));
    trocarVariante(btn, card, est);
  });
}