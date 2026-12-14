import { BasePage } from './basePage.js';

export class MyAdsPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="my-ads-title"]');
    this.cards = page.locator('[data-marker="my-ad-card"]');
  }

  async open() {
    await super.open('/my/advertisements');
  }

  cardByTitle(title) {
    return this.cards.filter({ hasText: title }).first();
  }

  cardTitle(card) {
    return card.locator('[data-marker="my-ad-card-title"]');
  }

  async getCardId(card) {
    const href = await card.locator('a[href*="/advertisements/"]').first().getAttribute('href');
    return href.split('/').pop();
  }
}
