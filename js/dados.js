// Camada de dados: sabe ler o JSON e a PokéAPI e entrega tudo no mesmo formato.
import { STATS, FONTE, IMG, IMG_SHINY } from "./config.js";

const API = "https://pokeapi.co/api/v2/pokemon";

export const tiposDe = (o) => [o.tipo, o.tipo2].filter(Boolean);

export async function lerJson() {
  const r = await fetch("data/pokemons.json");
  if (!r.ok) throw new Error(`JSON: erro ${r.status}`);
  return r.json();
}

// "solar-power" -> "Solar Power"
const bonito = (slug) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

// Modo "api": busca na PokéAPI (com cache em localStorage).
async function buscarComCache(id) {
  const chave = `pokemon-${id}`;
  try {
    const salvo = localStorage.getItem(chave);
    if (salvo) {
      const p = JSON.parse(salvo);
      if (p.stats !== undefined) return p; // entradas antigas (sem status) são refeitas
    }
  } catch {}
  const r = await fetch(`${API}/${id}`);
  if (!r.ok) throw new Error(`Pokémon ${id}: erro ${r.status}`);
  const d = await r.json();
  const arte = d.sprites.other["official-artwork"];
  const porNome = Object.fromEntries(d.stats.map((s) => [s.stat.name, s.base_stat]));
  const normais = d.abilities.filter((a) => !a.is_hidden).map((a) => bonito(a.ability.name));
  const oculta = d.abilities.find((a) => a.is_hidden);
  const p = {
    tipos: d.types.map((t) => t.type.name),
    imagem: arte.front_default,
    imagemShiny: arte.front_shiny,
    stats: STATS.map((s) => porNome[s.api]),
    habilidades: normais,
    habilidadeOculta: oculta ? bonito(oculta.ability.name) : null,
  };
  try { localStorage.setItem(chave, JSON.stringify(p)); } catch {}
  return p;
}

// Dados de uma variante lidos direto do JSON (síncrono; usado no primeiro desenho do cartão)
export function dadosDoJson(v) {
  return {
    tipos: tiposDe(v),
    imagem: IMG(v.id),
    imagemShiny: v.semShiny ? null : IMG_SHINY(v.id),
    stats: v.stats ?? null,
    habilidades: v.habilidades ?? [],
    habilidadeOculta: v.habilidadeOculta ?? null,
  };
}

// Devolve { tipos, imagem, imagemShiny, stats, habilidades, habilidadeOculta }
// de qualquer variante (espécie base ou forma), venha do JSON ou da API.
export async function resolver(v) {
  if (FONTE === "api") return buscarComCache(v.id);
  return dadosDoJson(v);
}