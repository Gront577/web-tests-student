import { test, expect } from '../../fixtures/api.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';
import { uniqueTitle } from '../../helpers/testData.js';

test('F1: пустое избранное показывает заголовок и сообщение', async ({ page }) => {
  const favoritesPage = new FavoritesPage(page);

  await favoritesPage.open();

  await expect(favoritesPage.title).toHaveText('Избранное');
  await expect(favoritesPage.emptyMessage).toBeVisible();
  await expect(favoritesPage.cards).toHaveCount(0);
});

test('F2: сердечко в каталоге добавляет карточку с тем же названием и ID', async ({ page, api }) => {
  const advertisement = await api.createAdvertisement({
    title: uniqueTitle('Избранное'),
    description: 'Описание для F2',
    price: 100,
    quantity: 1,
  });

  const catalogPage = new CatalogPage(page);
  const favoritesPage = new FavoritesPage(page);

  await catalogPage.open();
  await catalogPage.search(advertisement.title);
  const catalogCard = catalogPage.cardById(advertisement.id);
  await expect(catalogPage.cardTitle(catalogCard)).toHaveText(advertisement.title);

  const heart = catalogPage.favoriteButton(catalogCard);
  await expect(heart).toHaveAttribute('aria-pressed', 'false');
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');

  await favoritesPage.open();
  const favoriteCard = favoritesPage.cardById(advertisement.id);
  await expect(favoriteCard).toHaveCount(1);
  await expect(favoritesPage.cardTitle(favoriteCard)).toHaveText(advertisement.title);
  await expect(favoritesPage.favoriteButton(favoriteCard)).toHaveAttribute('aria-pressed', 'true');
});

test('F3: избранное сохраняется после обновления страницы', async ({ page, api }) => {
  const advertisement = await api.createAdvertisement({
    title: uniqueTitle('Обновление'),
    description: 'Описание для F3',
    price: 200,
    quantity: 1,
  });

  const catalogPage = new CatalogPage(page);
  const favoritesPage = new FavoritesPage(page);

  await catalogPage.open();
  await catalogPage.search(advertisement.title);
  const heart = catalogPage.favoriteButton(catalogPage.cardById(advertisement.id));
  await heart.click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');

  await favoritesPage.open();
  await expect(favoritesPage.cardById(advertisement.id)).toHaveCount(1);

  await page.reload({ waitUntil: 'networkidle' });

  await expect(favoritesPage.cardById(advertisement.id)).toHaveCount(1);
  await expect(favoritesPage.favoriteButton(favoritesPage.cardById(advertisement.id))).toHaveAttribute('aria-pressed', 'true');
});

test('F4: удаление из избранного убирает карточку и снимает сердечко в каталоге', async ({ page, api }) => {
  const advertisement = await api.createAdvertisement({
    title: uniqueTitle('Удаление'),
    description: 'Описание для F4',
    price: 300,
    quantity: 1,
  });

  const catalogPage = new CatalogPage(page);
  const favoritesPage = new FavoritesPage(page);

  await catalogPage.open();
  await catalogPage.search(advertisement.title);
  const catalogHeart = catalogPage.favoriteButton(catalogPage.cardById(advertisement.id));
  await catalogHeart.click();
  await expect(catalogHeart).toHaveAttribute('aria-pressed', 'true');

  await favoritesPage.open();
  const favoriteCard = favoritesPage.cardById(advertisement.id);
  await expect(favoriteCard).toHaveCount(1);
  await favoritesPage.favoriteButton(favoriteCard).click();

  await expect(favoriteCard).toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();

  await catalogPage.open();
  await catalogPage.search(advertisement.title);
  await expect(catalogPage.favoriteButton(catalogPage.cardById(advertisement.id))).toHaveAttribute('aria-pressed', 'false');
});

test('F5: поиск без совпадений и возврат карточек после очистки', async ({ page, api }) => {
  const first = await api.createAdvertisement({
    title: uniqueTitle('Поиск один'),
    description: 'Описание первого объявления',
    price: 400,
    quantity: 1,
  });
  const second = await api.createAdvertisement({
    title: uniqueTitle('Поиск два'),
    description: 'Описание второго объявления',
    price: 500,
    quantity: 1,
  });

  const catalogPage = new CatalogPage(page);
  const favoritesPage = new FavoritesPage(page);

  await catalogPage.open();
  for (const advertisement of [first, second]) {
    await catalogPage.search(advertisement.title);
    const heart = catalogPage.favoriteButton(catalogPage.cardById(advertisement.id));
    await expect(catalogPage.cardById(advertisement.id)).toHaveCount(1);
    await heart.click();
    await expect(heart).toHaveAttribute('aria-pressed', 'true');
  }

  await favoritesPage.open();
  await expect(favoritesPage.cardById(first.id)).toHaveCount(1);
  await expect(favoritesPage.cardById(second.id)).toHaveCount(1);

  await favoritesPage.search('несуществующееслово');
  await expect(favoritesPage.cards).toHaveCount(0);
  await expect(favoritesPage.emptyMessage).toBeVisible();

  await favoritesPage.clearSearch();
  await expect(favoritesPage.cardById(first.id)).toHaveCount(1);
  await expect(favoritesPage.cardById(second.id)).toHaveCount(1);
  await expect(favoritesPage.favoriteButton(favoritesPage.cardById(first.id))).toHaveAttribute('aria-pressed', 'true');
  await expect(favoritesPage.favoriteButton(favoritesPage.cardById(second.id))).toHaveAttribute('aria-pressed', 'true');
});
