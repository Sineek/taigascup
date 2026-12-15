import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, forkJoin, of } from 'rxjs';
import { CardCatalogService } from '../../services/card-catalog.service';

interface Rules {
  version: string;
  pointCap: number;
  leaders: Record<string, number>;
  cards: Record<string, number>;
  cardRarities?: Record<string, string>;
}

const RARITY_LABELS: Record<string, string> = {
  vanilla: 'Vanilla', common: 'C', uncommon: 'UC', rare: 'R', superRare: 'SR', secretRare: 'SEC',
};

@Component({
  selector: 'app-scoring-admin',
  standalone: true,
  templateUrl: './scoring-admin.component.html',
  styleUrl: './scoring-admin.component.css',
})
export class ScoringAdminComponent {
  rules: Rules | null = null;
  missingImages = new Set<string>();
  error = '';
  loading = true;
  readonly leadersPerPage = 10;
  leaderPage = 1;
  selectedCardCollection = '';

  constructor(
    private readonly http: HttpClient,
    private readonly cardCatalog: CardCatalogService,
  ) {
    forkJoin({
      rules: this.http.get<Rules>(`assets/scoring/rules.json?v=${Date.now()}`),
      cards: this.cardCatalog.getCards().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ rules }) => {
        this.rules = rules;
        this.selectedCardCollection = this.cardCollections[0] ?? '';
        this.loading = false;
      },
      error: () => { this.error = 'Não foi possível carregar a tabela.'; this.loading = false; },
    });
  }

  get leaderEntries(): [string, number][] {
    return Object.entries(this.rules?.leaders ?? {}).sort(([a], [b]) => a.localeCompare(b));
  }

  get cardEntries(): [string, number][] {
    return Object.entries(this.rules?.cards ?? {}).sort(([a], [b]) => a.localeCompare(b));
  }

  get paginatedLeaderEntries(): [string, number][] {
    const start = (this.leaderPage - 1) * this.leadersPerPage;
    return this.leaderEntries.slice(start, start + this.leadersPerPage);
  }

  get cardCollections(): string[] {
    return [...new Set(this.cardEntries.map(([code]) => code.split('-')[0]))]
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }

  get selectedCardEntries(): [string, number][] {
    return this.cardEntries.filter(([code]) => code.startsWith(`${this.selectedCardCollection}-`));
  }

  get leaderPageCount(): number {
    return Math.max(1, Math.ceil(this.leaderEntries.length / this.leadersPerPage));
  }

  changeLeaderPage(page: number): void {
    this.leaderPage = Math.min(Math.max(1, page), this.leaderPageCount);
  }

  cardImagePath(code: string): string {
    return this.cardCatalog.imageUrl(code);
  }

  rarityLabel(code: string): string {
    const rarity = this.rules?.cardRarities?.[code];
    return rarity ? ` (${RARITY_LABELS[rarity] ?? rarity})` : '';
  }

  imageLoadError(code: string): void {
    this.missingImages.add(code);
  }

}

