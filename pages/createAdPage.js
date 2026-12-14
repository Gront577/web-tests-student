import { BasePage } from './basePage.js';

export class CreateAdPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.locator('[data-marker="create-ad-form"]');
    this.titleInput = page.locator('[data-marker="title-input"]');
    this.descriptionInput = page.locator('[data-marker="description-input"]');
    this.priceInput = page.locator('[data-marker="price-input"]');
    this.photoInput = page.locator('[data-marker="photo-input"]');
    this.quantityToggle = page.locator('[data-marker="quantity-toggle"]');
    this.quantityInput = page.locator('[data-marker="quantity-input"]');
    this.submitButton = page.locator('[data-marker="submit-button"]');

    this.titleError = page.locator('[data-marker="title-error"]');
    this.descriptionError = page.locator('[data-marker="description-error"]');
    this.photoError = page.locator('[data-marker="photo-error"]');
    this.priceError = page.locator('[data-marker="price-error"]');
    this.quantityError = page.locator('[data-marker="quantity-error"]');
  }

  async open() {
    await super.open('/advertisements/create');
  }

  async fillTitle(title) {
    await this.titleInput.fill(title);
  }

  async fillDescription(description) {
    await this.descriptionInput.fill(description);
  }

  async fillPrice(price) {
    await this.priceInput.fill(String(price));
  }

  async uploadPhoto(path) {
    await this.photoInput.setInputFiles(path);
  }

  async enableQuantity() {
    await this.quantityToggle.click();
  }

  async fillQuantity(quantity) {
    await this.quantityInput.fill(String(quantity));
  }

  async submit() {
    await this.submitButton.click();
  }
}
