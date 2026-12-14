# Pokédex

Site estático que lista os **1025 Pokémon** (Geração 1 a 9) em cartões, com **tipos completos**, **formas alternativas** (Mega, regionais, Gigantamax etc.) e **versões shiny**. Feito só com HTML, CSS e JavaScript puro, sem frameworks nem etapa de build.

O projeto nasceu para eliminar a duplicação de um site com 9 páginas quase idênticas: agora o cabeçalho/menu existe em **um só lugar** e os cartões são **gerados a partir de dados**.

---

## Sumário

1. [Funcionalidades](#funcionalidades)
2. [Como executar](#como-executar)
3. [Estrutura de pastas](#estrutura-de-pastas)
4. [Como cada parte funciona](#como-cada-parte-funciona)
5. [Formato dos dados (`pokemons.json`)](#formato-dos-dados-pokemonsjson)
6. [Fontes de dados: JSON local ou PokéAPI](#fontes-de-dados-json-local-ou-pokéapi)
7. [Como personalizar](#como-personalizar)
8. [Hospedagem](#hospedagem)
9. [Limitações conhecidas](#limitações-conhecidas)
10. [Solução de problemas](#solução-de-problemas)
11. [Créditos](#créditos)

---

## Funcionalidades

| Recurso | Descrição |
|---|---|
| **Listagem completa** | `index.html` mostra todos os 1025 Pokémon. |
| **Página por tipo** | `tipo.html?tipo=fire` mostra só os Pokémon de um tipo (como tipo primário **ou** secundário). Uma única página substitui as 9 duplicadas. |
| **18 tipos** | Normal, Fogo, Água, Planta, Elétrico, Gelo, Lutador, Veneno, Terra, Voador, Psíquico, Inseto, Pedra, Fantasma, Dragão, Sombrio, Aço e Fada, cada um com sua cor. |
| **Tipos completos no cartão** | Todo cartão exibe os selos de tipo primário e secundário (quando existe). |
| **Formas alternativas** | O botão **↻** percorre as formas do Pokémon (Normal → Mega → Gigantamax → …). A imagem **e os tipos** mudam conforme a forma (ex.: Mega Charizard X é Fogo/Dragão). |
| **Versão shiny** | O botão **✨ Shiny** alterna a imagem normal/shiny. Funciona junto com as formas. |
| **Menu único** | O cabeçalho é um Web Component reutilizado em todas as páginas, com destaque automático para a página atual. |
| **Cartão completo** | Ordem do cartão: imagem, nome, tipos, habilidades, botões (↻ forma e ✨ shiny), texto da Pokédex e status base. |
| **Texto da Pokédex** | Todo cartão mostra a descrição oficial do Pokémon. |
| **Status base e habilidades** | Direto no cartão: barras dos 6 status base (HP, Ataque, Defesa, Atq. Esp., Def. Esp., Velocidade), o total e as habilidades (as ocultas aparecem marcadas). Mudam junto com a forma escolhida. |
| **Carregar mais** | Os cartões aparecem de 60 em 60, para a página ficar leve. |
| **Tema claro/escuro** | Segue a preferência do sistema (`prefers-color-scheme`). |
| **Responsivo e acessível** | Grade fluida, imagens com `alt`, botões com `aria-label`/`aria-pressed`, navegação com `aria-current`. |

---

## Como executar

O projeto usa **módulos ES** e `fetch` para ler o JSON, então **não funciona abrindo o HTML direto (`file://`)**. Use um servidor local, a partir da pasta do projeto:

```bash
# opção 1 (Node.js)
npx serve .

# opção 2 (Python)
python3 -m http.server 8000
```

Depois abra o endereço indicado (por exemplo `http://localhost:3000` ou `http://localhost:8000`). Outra opção é a extensão **Live Server** do VS Code.

É necessário **acesso à internet**: as imagens são carregadas do repositório de sprites da PokéAPI no GitHub.

---

## Estrutura de pastas

```
pokedex/
├── index.html                  # Página inicial (todos os Pokémon)
├── tipo.html                   # Molde da página por tipo (?tipo=fire)
├── README.md
├── css/
│   └── style.css               # Estilos (temas, grade, cartões, botões, status)
├── components/
│   └── site-header.js          # Web Component <site-header> (menu, tema)
├── img/
│   └── pokebolas.jpg           # Padrão do fundo animado (tema claro)
├── js/
│   ├── config.js               # Tipos/cores, status, fonte de dados e URLs das imagens
│   ├── dados.js                # Leitura do JSON/PokéAPI (`resolver`)
│   ├── card.js                 # Cartão: HTML, painel de status e botões
│   └── cards.js                # Página: filtro por tipo e paginação
└── data/
    └── pokemons.json           # 1025 Pokémon, com tipos, formas, status e habilidades
```

---

## Como cada parte funciona

### `index.html` e `tipo.html`

São praticamente idênticos: um `<site-header>`, um título (`#titulo`) e uma seção vazia (`#cards`) que o JavaScript preenche. A diferença está na **URL**: `tipo.html?tipo=fire` faz o `cards.js` filtrar apenas Pokémon do tipo Fogo. Para as 18 páginas de tipo, **não é preciso criar 18 arquivos**.

### `components/site-header.js`

Define o elemento `<site-header>`. Ele:

- lê a lista de tipos de `js/config.js` e monta o menu (Início + 18 tipos);
- lê `?tipo=` da URL e marca o link ativo com `aria-current="page"` (estilizado em `style.css`).

Mudou o menu? Só este arquivo (ou o `config.js`) precisa ser editado, e todas as páginas refletem a mudança.

### `js/config.js`

Concentra o que é compartilhado:

- `TIPOS`: lista com `slug` (nome em inglês, igual ao da PokéAPI), `label` (em português) e `cor`;
- `FONTE`: `"json"` (padrão) ou `"api"`;
- `IMG(id)` e `IMG_SHINY(id)`: montam a URL da imagem oficial (normal e shiny) a partir do id.

### `js/dados.js`

Camada de dados. `lerJson()` busca `data/pokemons.json`; `dadosDoJson(variante)` lê os dados do JSON (usado no primeiro desenho do cartão) e `resolver(variante)` devolve `{ tipos, imagem, imagemShiny, stats, habilidades, habilidadeOculta }` de qualquer variante (base ou forma), seja no modo `json` ou `api` (neste, com cache em `localStorage`).

### `js/card.js`

| Trecho | Papel |
|---|---|
| `criarCard(p)` | Gera o HTML do cartão e registra o estado dele (forma atual, shiny ligado ou não). |
| `painelHabilidades(dados)` / `painelStatus(dados)` | Montam as etiquetas de habilidades (sempre lado a lado, com a fonte reduzida automaticamente para caber) e as barras de status com o total. |
| `atualizarCard(...)` | Atualiza imagem, tipos, cor, status/habilidades e botões após uma troca de forma ou shiny. |
| `ligarEventos(container)` | Um único `click` no contêiner trata **↻** e **✨** de todos os cartões (delegação de eventos). |

### `js/cards.js`

Só a página: lê `?tipo=`, filtra a lista, define o título e renderiza 60 cartões por vez com o botão "Carregar mais".

### `css/style.css`

Os cartões usam **subgrid**: cada cartão ocupa as mesmas 7 linhas da grade (imagem, nome, tipos, habilidades, botões, Pokédex, status), então os blocos e as linhas divisórias ficam alinhados entre os cartões da mesma linha.

Variáveis CSS (`--bg`, `--fg`, `--surface`, `--borda`) com valores para modo claro e escuro. Cada cartão recebe a variável `--cor` (cor do tipo primário da variante exibida), usada na borda, nos botões e no brilho do shiny.

---

## Formato dos dados (`pokemons.json`)

Lista de objetos, ordenada pelo número da Pokédex:

```json
{
  "id": 6,
  "nome": "Charizard",
  "tipo": "fire",
  "tipo2": "flying",
  "descricao": "Its wings can carry this Pokémon close to an altitude of 4,600 feet. …",
  "stats": [78, 84, 78, 109, 85, 100],
  "habilidades": ["Blaze"],
  "habilidadeOculta": "Solar Power",
  "formas": [
    { "id": 10034, "nome": "Mega X", "tipo": "fire", "tipo2": "dragon",
      "stats": [78, 130, 111, 130, 85, 100], "habilidades": ["Tough Claws"] }
  ]
}
```

| Campo | Obrigatório | Descrição |
|---|---|---|
| `id` | sim | Número da Pokédex nacional (1 a 1025). Também define a imagem. |
| `nome` | sim | Nome da espécie (em inglês, como na PokéAPI). |
| `tipo` | sim | Tipo primário (um `slug` de `TIPOS`). |
| `tipo2` | não | Tipo secundário, só quando existe. |
| `descricao` | não | Texto da Pokédex da espécie (em inglês). As formas reutilizam o texto da espécie. |
| `stats` | sim | Status base, nesta ordem: HP, Ataque, Defesa, Atq. Esp., Def. Esp., Velocidade. |
| `habilidades` | não | Habilidades normais (em inglês, como na PokéAPI). |
| `habilidadeOculta` | não | Habilidade oculta, quando existe. |
| `formas` | não | Lista de formas alternativas (cada uma com seus próprios `stats` e habilidades). |
| `formas[].id` | sim | **Id da forma** na PokéAPI (≥ 10001), usado na imagem. |
| `formas[].nome` | sim | Rótulo exibido no botão (em português). |
| `formas[].tipo` / `tipo2` | sim / não | Tipos **da forma** (podem diferir da forma normal). |
| `formas[].semShiny` | não | `true` quando a forma não tem imagem shiny. |

**Origem dos dados:** gerados a partir dos arquivos CSV oficiais do repositório [PokeAPI/pokeapi](https://github.com/PokeAPI/pokeapi) (tabelas de Pokémon, tipos, nomes e formas). Foram incluídas somente as formas que têm imagem oficial (322 formas, em 224 Pokémon). Formas sem imagem, como as duas do Koraidon e as duas do Miraidon, ficaram de fora.

**Imagens:** `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{id}.png` (e `.../shiny/{id}.png` para shiny).

---

## Fontes de dados: JSON local ou PokéAPI

Em `js/config.js`:

```javascript
export const FONTE = "json"; // ou "api"
```

- **`"json"` (padrão):** tipos e formas vêm do `pokemons.json`; só as imagens vêm da internet. Rápido e sem limite de requisições.
- **`"api"`:** tipos e imagens vêm da [PokéAPI](https://pokeapi.co). O JSON passa a ser usado como lista de ids e de formas. São consultados apenas os Pokémon visíveis (60 por vez) e as formas no momento do clique, tudo com cache em `localStorage`.

Os cartões e botões funcionam igual nos dois modos, já que ambos passam pela função `resolver`.

---

## Como personalizar

**Adicionar um Pokémon ou forma:** inclua um objeto em `data/pokemons.json` seguindo o formato acima.

**Mudar nomes, cores ou rótulos dos tipos:** edite `TIPOS` em `js/config.js`.

**Traduzir/editar o texto da Pokédex:** altere o campo `descricao` da espécie em `data/pokemons.json`.

**Mudar os status exibidos:** edite `STATS` (rótulos) e `STAT_MAX` (valor da barra cheia) em `js/config.js`.

**Mudar quantos cartões aparecem por vez:** altere `POR_PAGINA` em `js/cards.js`.

**Mudar o visual:** edite as variáveis no topo de `css/style.css`.

**Adicionar um link ao menu:** em `components/site-header.js`, acrescente o `<a>` dentro do template do cabeçalho.

**Traduzir ou renomear formas:** altere o campo `nome` das entradas em `formas`.

---

## Hospedagem

Por ser 100% estático, pode ser publicado em qualquer serviço de hospedagem de arquivos: **GitHub Pages**, **Netlify**, **Vercel**, **Cloudflare Pages** etc. Basta enviar a pasta inteira. Não há build nem variáveis de ambiente.

---

## Limitações conhecidas

- Os **nomes das espécies** estão em inglês (a PokéAPI não oferece nomes oficiais em português).
- Os **nomes das formas** foram traduzidos para português a partir dos nomes em inglês; algum pode merecer ajuste.
- Muitas formas são **apenas cosméticas** (por exemplo, os bonés do Pikachu): mudam a imagem, não os tipos.
- Alguns Pokémon com duas formas de mesmo nome usam numeração (ex.: "Gigantamax 1" e "Gigantamax 2" no Urshifu).
- **Não há busca por nome** nem página de detalhes completa (só status base e habilidades, sem golpes, evoluções etc.).
- Os **nomes das habilidades** e os **textos da Pokédex** estão em inglês (a PokéAPI não tem textos em português).
- As imagens dependem do GitHub; sem internet, os cartões aparecem sem figura.
- O JSON é um retrato da PokéAPI na época em que foi gerado; Pokémon e formas lançados depois não aparecem até o arquivo ser atualizado.

---

## Solução de problemas

| Sintoma | Causa provável | Solução |
|---|---|---|
| Página em branco ou erro de CORS/módulo no console | Aberta via `file://` | Rode um servidor local (veja [Como executar](#como-executar)). |
| "Não foi possível carregar os cartões" | `data/pokemons.json` não encontrado ou inválido; ou falha da PokéAPI no modo `api` | Confira o caminho/JSON; no modo `api`, tente `FONTE = "json"`. |
| Cartões sem imagem | Sem internet ou GitHub bloqueado | Verifique a conexão. |
| Menu sem destaque na página atual | A página não foi aberta com os parâmetros esperados | Use `tipo.html?tipo=...` para as páginas por tipo. |
| Botão ✨ desabilitado | A forma atual não tem imagem shiny | Esperado; escolha outra forma. |
| Dados antigos no modo `api` | Cache do `localStorage` | Limpe os dados do site (ou apague as chaves `pokemon-*`). |

---

## Créditos

- Dados e imagens: [PokéAPI](https://pokeapi.co) e [PokeAPI/sprites](https://github.com/PokeAPI/sprites).
- Pokémon e todos os nomes e imagens relacionados são marcas registradas de Nintendo, Game Freak e Creatures Inc. Este projeto é **não oficial**, sem fins comerciais, feito para estudo.