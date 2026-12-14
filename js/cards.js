// Página: lê a URL, filtra a lista e renderiza os cartões em lotes.
import { lerJson } from "./dados.js";
import { criarCard, ligarEventos, label } from "./card.js";

const container = document.getElementById("cards");
const titulo = document.getElementById("titulo");
const POR_PAGINA = 60;

async function iniciar() {
  const tipo = new URLSearchParams(location.search).get("tipo");
  if (titulo) titulo.textContent = tipo ? `Tipo ${label(tipo)}` : "Todos os Pokémon";
  document.title = `${titulo?.textContent ?? "Pokédex"} · Pokédex`;
  container.innerHTML = '<p class="aviso">Carregando…</p>';
  ligarEventos(container);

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