import { TIPOS, FONTE, IMG, IMG_SHINY } from "./config.js";

const container = document.getElementById("cards");
const titulo = document.getElementById("titulo");
const API = "https://pokeapi.co/api/v2/pokemon";
const POR_PAGINA = 60;

const cor = (slug) => TIPOS.find((t) => t.slug === slug)?.cor ?? "#888";
const label = (slug) => TIPOS.find((t) => t.slug === slug)?.label ?? slug;
const tiposDe = (o) => [o.tipo, o.tipo2].filter(Boolean);

// ---------- Dados ----------
async function lerJson() {
  const r = await fetch("data/pokemons.json");
  if (!r.ok) throw new Error(`JSON: erro ${r.status}`);
  return r.json();
}

// Modo "api": busca no PokéAPI (com cache). Usado também para as formas.
async function buscarComCache(id) {
  const chave = `pokemon-${id}`;
  try {
    const salvo = localStorage.getItem(chave);
    if (salvo) {
      const p = JSON.parse(salvo);
      if (p.imagemShiny !== undefined) return p;
    }
  } catch {}
  const r = await fetch(`${API}/${id}`);
  if (!r.ok) throw new Error(`Pokémon ${id}: erro ${r.status}`);
  const d = await r.json();
  const p = {
    tipos: d.types.map((t) => t.type.name),
    imagem: d.sprites.other["official-artwork"].front_default,
    imagemShiny: d.sprites.other["official-artwork"].front_shiny,
  };
  try { localStorage.setItem(chave, JSON.stringify(p)); } catch {}
  return p;
}

// Devolve { tipos, imagem, imagemShiny } de qualquer variante (base ou forma)
async function resolver(v) {
  if (FONTE === "api") return buscarComCache(v.id);
  return { tipos: tiposDe(v), imagem: IMG(v.id), imagemShiny: v.semShiny ? null : IMG_SHINY(v.id) };
}

// ---------- Cartão ----------
const porId = new Map(); // id da espécie -> { variantes: [base, ...formas], atual }

const badges = (tipos) =>
  tipos.map((t) => `<span class="badge" style="background:${cor(t)}">${label(t)}</span>`).join("");

function criarCard(p) {
  const variantes = [{ ...p, nome: "Normal" }, ...(p.formas ?? [])];
  porId.set(p.id, { variantes, atual: 0, shiny: false, dados: null });
  const botao = p.formas?.length
    ? `<button type="button" class="forma-btn" aria-label="Alternar forma de ${p.nome}">
         ↻ <span class="forma-nome">Normal</span> <small>1/${variantes.length}</small></button>`
    : "";
  return `
    <article class="card" data-id="${p.id}" style="--cor:${cor(p.tipo)}">
      <img src="${IMG(p.id)}" alt="${p.nome}" loading="lazy" width="200" height="200">
      <h2><small>#${String(p.id).padStart(3, "0")}</small> ${p.nome}</h2>
      <div class="tipos" aria-live="polite">${badges(tiposDe(p))}</div>
      <div class="acoes">
        ${botao}
        <button type="button" class="shiny-btn" aria-pressed="false"
          aria-label="Ver versão shiny de ${p.nome}">✨ Shiny</button>
      </div>
    </article>`;
}

// Mostra a variante atual (forma + shiny) no cartão
function atualizarCard(card, est, dados) {
  const v = est.variantes[est.atual];
  const temShiny = !!dados.imagemShiny;
  if (!temShiny) est.shiny = false; // forma sem versão shiny: volta ao normal

  const img = card.querySelector("img");
  img.classList.add("trocando");
  img.onload = img.onerror = () => img.classList.remove("trocando");
  img.src = est.shiny ? dados.imagemShiny : dados.imagem;
  img.alt = `${card.querySelector("h2").textContent.trim()} (${v.nome}${est.shiny ? ", shiny" : ""})`;

  card.querySelector(".tipos").innerHTML = badges(dados.tipos);
  card.style.setProperty("--cor", cor(dados.tipos[0]));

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

// Um único listener cuida dos dois botões de todos os cartões
container.addEventListener("click", async (e) => {
  const btn = e.target.closest(".forma-btn, .shiny-btn");
  if (!btn) return;
  const card = btn.closest(".card");
  const est = porId.get(Number(card.dataset.id));
  const anterior = { atual: est.atual, shiny: est.shiny };

  if (btn.classList.contains("forma-btn")) est.atual = (est.atual + 1) % est.variantes.length;
  else est.shiny = !est.shiny;

  btn.disabled = true;
  try {
    const dados = await resolver(est.variantes[est.atual]);
    atualizarCard(card, est, dados);
  } catch (err) {
    console.error(err);
    Object.assign(est, anterior); // desfaz se a API falhar
  } finally {
    if (btn.classList.contains("forma-btn")) btn.disabled = false;
    else btn.disabled = btn.title !== "";
  }
});

// ---------- Página ----------
async function iniciar() {
  const tipo = new URLSearchParams(location.search).get("tipo");
  if (titulo) titulo.textContent = tipo ? `Tipo ${label(tipo)}` : "Todos os Pokémon";
  document.title = `${titulo?.textContent ?? "Pokédex"} · Pokédex`;
  container.innerHTML = '<p class="aviso">Carregando…</p>';

  try {
    const todos = await lerJson();
    const lista = tipo ? todos.filter((p) => p.tipo === tipo || p.tipo2 === tipo) : todos;
    if (!lista.length) {
      container.innerHTML = '<p class="aviso">Nenhum Pokémon encontrado.</p>';
      return;
    }

    let mostrados = 0;
    container.innerHTML = "";
    const mais = document.createElement("button");
    mais.className = "mais";
    mais.addEventListener("click", proxima);
    container.append(mais);

    function proxima() {
      const fatia = lista.slice(mostrados, mostrados + POR_PAGINA);
      mais.insertAdjacentHTML("beforebegin", fatia.map(criarCard).join(""));
      mostrados += fatia.length;
      mais.textContent = `Carregar mais (${mostrados}/${lista.length})`;
      mais.hidden = mostrados >= lista.length;
    }
    proxima();
  } catch (e) {
    console.error(e);
    container.innerHTML = '<p class="aviso erro">Não foi possível carregar os cartões.</p>';
  }
}
iniciar();
