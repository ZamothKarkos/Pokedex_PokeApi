// Única fonte de verdade: usada pelo menu e pelos cartões.
export const TIPOS = [
  { slug: "normal",   label: "Normal",   cor: "#a8a878" },
  { slug: "fire",     label: "Fogo",     cor: "#f08030" },
  { slug: "water",    label: "Água",     cor: "#6890f0" },
  { slug: "grass",    label: "Planta",   cor: "#78c850" },
  { slug: "electric", label: "Elétrico", cor: "#f8d030" },
  { slug: "ice",      label: "Gelo",     cor: "#98d8d8" },
  { slug: "fighting", label: "Lutador",  cor: "#c03028" },
  { slug: "poison",   label: "Veneno",   cor: "#a040a0" },
  { slug: "ground",   label: "Terra",    cor: "#e0c068" },
  { slug: "flying",   label: "Voador",   cor: "#a890f0" },
  { slug: "psychic",  label: "Psíquico", cor: "#f85888" },
  { slug: "bug",      label: "Inseto",   cor: "#a8b820" },
  { slug: "rock",     label: "Pedra",    cor: "#b8a038" },
  { slug: "ghost",    label: "Fantasma", cor: "#705898" },
  { slug: "dragon",   label: "Dragão",   cor: "#7038f8" },
  { slug: "dark",     label: "Sombrio",  cor: "#705848" },
  { slug: "steel",    label: "Aço",      cor: "#b8b8d0" },
  { slug: "fairy",    label: "Fada",     cor: "#ee99ac" },
];

// "json" = data/pokemons.json (+ imagens do repositório da PokéAPI)
// "api"  = PokéAPI (dados completos, com cache em localStorage)
export const FONTE = "json";

export const IMG = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export const IMG_SHINY = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;

// Status base, na ordem em que aparecem no JSON (`stats: [hp, atq, def, atqEsp, defEsp, vel]`)
// `api` = nome do status na PokéAPI (usado só no modo "api").
export const STATS = [
  { api: "hp",              label: "HP" },
  { api: "attack",          label: "Ataque" },
  { api: "defense",         label: "Defesa" },
  { api: "special-attack",  label: "Atq. Esp." },
  { api: "special-defense", label: "Def. Esp." },
  { api: "speed",           label: "Velocidade" },
];

// Maior status base possível (Blissey, HP 255): define a barra cheia.
export const STAT_MAX = 255;