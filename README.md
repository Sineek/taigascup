# Taiga's Cup — Gerador de Posts (Angular)

Versão Angular do gerador de posts, componentizada e com biblioteca local de imagens.

## Estrutura principal

- `GeneratorControlsComponent`: formulário do evento, roda, validação e downloads.
- `RankEditorComponent`: editor reutilizável de cada colocação do Top 3.
- `ImageLibraryComponent`: modal reutilizável com busca, filtro e miniaturas.
- `PostPreviewComponent`: canvases e exportação das imagens.
- `PostRendererService`: desenho, posicionamento, zoom, fonte e exportação PNG.
- `ImageLibraryService`: carrega o índice da biblioteca em `assets`.
- `scripts/generate-library.mjs`: varre as pastas da biblioteca e gera o JSON automaticamente.
- `assets/templates/`: templates do PSD que antes estavam em Base64.

## Executar

```bash
npm install
npm start
```

Depois acesse `http://localhost:4200`.

## Biblioteca de imagens

Você pode continuar usando os inputs de arquivo normalmente ou clicar em **📚 Abrir biblioteca**.

### Fonte única das imagens de cartas

Todas as prévias de carta do app (filtro de líder do torneio, calculadora offmeta, tabela de pontuação, proxy, gerador de post, biblioteca da colocação e roda de líderes) usam o mesmo catálogo, através do `CardCatalogService` (`src/app/services/card-catalog.service.ts`).

O catálogo `src/assets/library/cards.json` é gerado a partir de:

```text
src/assets/library/
├── Cards/<coleção>/<código>.png|jpg        imagem cheia (proxy e posts)
├── Cards/<coleção>/<código>_small.jpg      miniatura (prévias)
├── card-names.json                         nome de cada código
├── card-colors.json                        cores de cada código
└── card-leaders.json                       códigos que são Líderes
```

Para adicionar uma coleção nova: coloque as imagens em `Cards/<coleção>/`, cadastre nomes e cores, inclua os Líderes em `card-leaders.json` e rode `npm run library:generate`.

### Rodas

As imagens de roda ficam em `src/assets/library/wheels/<coleção>/`. A primeira subpasta vira o filtro de coleção; imagens soltas em `wheels/` aparecem como **Geral**.

Formatos reconhecidos: PNG, JPG/JPEG e WEBP.

### Atualizar a biblioteca

Rode:

```bash
npm run library:generate
```

O script gera `src/assets/library/library.json` automaticamente. Você não precisa editar esse JSON.

`npm start` e `npm run build` já executam a atualização da biblioteca antes do Angular.

### Cores das cartas

As cores usadas na busca do módulo Proxy ficam em
`src/assets/library/card-colors.json` e são incorporadas ao catálogo por
`npm run library:generate`. Parte dos dados foi derivada do catálogo
[Koala Kollect](https://github.com/hotavocado/koala-kollect-data), licenciado
sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), e complementada
localmente para as coleções mais recentes.

## Fonte

O projeto tenta usar `VAG Rounded BT` instalada localmente. Se ela não existir no computador, utiliza uma fonte arredondada de fallback.

## Comportamento preservado

- Canvas 1080 × 1080 para colocação e roda.
- Número da edição centralizado no mesmo ponto do código original.
- Upload da roda com zoom e posição X/Y.
- Top 3 com nick, imagem, zoom e posição X/Y.
- Seleção de imagens por arquivo ou pela biblioteca local.
- Busca e filtro por coleção na biblioteca.
- Validação antes dos downloads.
- Exportação individual ou das duas imagens em PNG.
- Processamento totalmente local no navegador.
