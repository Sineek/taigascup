export type CardColor = 'red' | 'green' | 'blue' | 'purple' | 'black' | 'yellow';

/** Uma carta do catálogo único (src/assets/library/cards.json, gerado por scripts/generate-library.mjs). */
export interface CardCatalogEntry {
  code: string;
  name: string;
  colors: CardColor[];
  /** Imagem em tamanho cheio (PDF de proxy, posts). */
  image: string;
  /** Miniatura leve para prévias em listas e tabelas. */
  thumbnail: string;
  /** true quando a carta é um Líder (lista em src/assets/library/card-leaders.json). */
  leader?: boolean;
}
