import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, tap } from 'rxjs';
import { CardCatalogEntry } from '../models/card-catalog.model';

export type CardImageSize = 'thumbnail' | 'full';

const CARDS_ROOT = 'assets/library/Cards';

/**
 * Fonte única de dados e imagens de cartas do app.
 * Toda prévia de carta (torneio, calculadora, pontuação, proxy, gerador de post,
 * biblioteca, colocação e roda de líderes) deve passar por aqui.
 */
@Injectable({ providedIn: 'root' })
export class CardCatalogService {
  private readonly byCode = new Map<string, CardCatalogEntry>();
  private readonly cards$: Observable<CardCatalogEntry[]>;
  private readonly leaders$: Observable<CardCatalogEntry[]>;

  constructor(http: HttpClient) {
    this.cards$ = http.get<CardCatalogEntry[]>(`assets/library/cards.json?v=${Date.now()}`).pipe(
      map((cards) => [...cards].sort((left, right) => compareCardCodes(left.code, right.code))),
      tap((cards) => {
        this.byCode.clear();
        for (const card of cards) this.byCode.set(card.code.toUpperCase(), card);
      }),
      shareReplay(1),
    );
    this.leaders$ = this.cards$.pipe(
      map((cards) => cards.filter((card) => card.leader)),
      catchError(() => of([])),
      shareReplay(1),
    );
  }

  /** Catálogo completo, ordenado. Emite erro se o catálogo não puder ser carregado. */
  getCards(): Observable<CardCatalogEntry[]> {
    return this.cards$;
  }

  /** Apenas os Líderes. Em caso de erro, emite lista vazia. */
  getLeaders(): Observable<CardCatalogEntry[]> {
    return this.leaders$;
  }

  /** Busca síncrona; só encontra depois que o catálogo foi carregado. */
  findCard(code: string): CardCatalogEntry | undefined {
    return this.byCode.get(code.trim().toUpperCase());
  }

  /**
   * URL da imagem de uma carta. Usa o catálogo quando já carregado e, enquanto isso,
   * cai na convenção de pastas (Cards/<coleção>/<código>_small.jpg ou .png).
   */
  imageUrl(code: string, size: CardImageSize = 'thumbnail'): string {
    const normalized = code.trim().toUpperCase();
    const card = this.byCode.get(normalized);
    if (card) return size === 'full' ? card.image : card.thumbnail;
    const collection = normalized.split('-')[0];
    return size === 'full'
      ? `${CARDS_ROOT}/${collection}/${normalized}.png`
      : `${CARDS_ROOT}/${collection}/${normalized}_small.jpg`;
  }

  /** Coleção (prefixo) de um código, ex.: OP01-001 → OP01. */
  collectionOf(code: string): string {
    return code.trim().toUpperCase().split('-')[0];
  }
}

/** Ordenação padrão: OP, EB, ST, P; coleções e números mais recentes primeiro. */
export function compareCardCodes(left: string, right: string): number {
  const leftParts = parseCardCode(left);
  const rightParts = parseCardCode(right);
  const familyPriority: Record<string, number> = { OP: 0, EB: 1, ST: 2, P: 3 };
  const leftPriority = familyPriority[leftParts.family] ?? 10;
  const rightPriority = familyPriority[rightParts.family] ?? 10;
  return leftPriority - rightPriority
    || rightParts.collection - leftParts.collection
    || rightParts.number - leftParts.number
    || right.localeCompare(left, undefined, { numeric: true });
}

function parseCardCode(code: string): { family: string; collection: number; number: number } {
  const match = code.toUpperCase().match(/^([A-Z]+)(\d*)-(\d+)$/);
  return {
    family: match?.[1] ?? code.toUpperCase(),
    collection: Number(match?.[2] ?? -1),
    number: Number(match?.[3] ?? -1),
  };
}
