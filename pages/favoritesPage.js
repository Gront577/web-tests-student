import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="favorites-title"]');
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async search(query) {
    await this.searchInput.fill(query);
  }

  async clearSearch() {
    await this.searchInput.fill('');
  }

  cardById(id) {
    return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) });
  }

  cardTitle(card) {
    return card.locator('[data-marker="ad-card-title"]');
  }

  favoriteButton(card) {
    return card.locator('[data-marker="favorite-button"]');
  }
}
