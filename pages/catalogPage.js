import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/');
  }

  async search(query) {
    await this.searchInput.fill(query);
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
