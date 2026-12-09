export type ImageLibraryCategory = 'wheels' | 'leaders';

export interface LibraryImage {
  name: string;
  fileName: string;
  collection: string;
  /** Imagem usada no post (tamanho cheio). */
  path: string;
  /** Miniatura para a grade da biblioteca; quando ausente usa path. */
  thumbnail?: string;
  category: ImageLibraryCategory;
}

export interface ImageLibraryManifest {
  generatedAt: string;
  wheels: LibraryImage[];
}
