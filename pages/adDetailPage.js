import { BasePage } from './basePage.js';

export class AdDetailPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="ad-title"]');
    this.price = page.locator('[data-marker="ad-price"]');
    this.description = page.locator('[data-marker="ad-description"]');
    this.quantity = page.locator('[data-marker="ad-quantity"]');
    this.photo = page.locator('img[alt*="фото"]').first();
  }

  async open(id) {
    await super.open(`/advertisements/${id}`);
  }
}
