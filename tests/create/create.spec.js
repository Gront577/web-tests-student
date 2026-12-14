import { test, expect } from '../../fixtures/api.fixture.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MyAdsPage } from '../../pages/myAdsPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { AdDetailPage } from '../../pages/adDetailPage.js';
import { uniqueTitle, formatPrice } from '../../helpers/testData.js';

test('C1: публикация объявления и проверка на всех страницах', async ({ authedPage, api }) => {
  const page = authedPage;
  const createAdPage = new CreateAdPage(page);
  const myAdsPage = new MyAdsPage(page);
  const catalogPage = new CatalogPage(page);
  const adDetailPage = new AdDetailPage(page);

  const title = uniqueTitle('Создание');
  const description = 'Описание из автотеста C1';
  const price = 12345;
  const quantity = 2;

  await createAdPage.open();
  await createAdPage.fillTitle(title);
  await createAdPage.fillDescription(description);
  await createAdPage.fillPrice(price);
  await createAdPage.enableQuantity();
  await createAdPage.fillQuantity(quantity);
  await createAdPage.uploadPhoto('assets/test-photo.png');
  await createAdPage.submit();

  // После публикации сайт переводит в «Мои объявления».
  await expect(page).toHaveURL(/\/my\/advertisements/);

  // Сохраняем ID сразу после создания, чтобы очистить объявление в конце теста.
  const myCard = myAdsPage.cardByTitle(title);
  await expect(myAdsPage.cardTitle(myCard)).toHaveText(title);
  const id = await myAdsPage.getCardId(myCard);
  api.trackId(id);

  // В каталоге ищем полное название и проверяем карточку с точным названием.
  await catalogPage.open();
  await catalogPage.search(title);
  const catalogCard = catalogPage.cardById(id);
  await expect(catalogPage.cardTitle(catalogCard)).toHaveText(title);

  // Открываем карточку из выдачи и проверяем все поля и фотографию.
  await catalogPage.cardTitle(catalogCard).click();
  await expect(page).toHaveURL(new RegExp(`/advertisements/${id}$`));
  await expect(adDetailPage.title).toHaveText(title);
  await expect(adDetailPage.description).toHaveText(description);
  await expect(adDetailPage.price).toHaveText(formatPrice(price));
  await expect(adDetailPage.quantity).toHaveText(`В наличии ${quantity} шт.`);
  await expect(adDetailPage.photo).toBeVisible();
});

test('C2: пустая форма показывает три обязательных сообщения', async ({ authedPage }) => {
  const page = authedPage;
  const createAdPage = new CreateAdPage(page);

  await createAdPage.open();
  await createAdPage.submit();

  await expect(page).toHaveURL(/\/advertisements\/create/);
  await expect(createAdPage.form).toBeVisible();
  await expect(createAdPage.titleError).toHaveText('Введите название объявления');
  await expect(createAdPage.descriptionError).toHaveText('Добавьте описание');
  await expect(createAdPage.photoError).toHaveText('Загрузите хотя бы одну фотографию');
});

test('C3: гость переводится на страницу входа', async ({ page }) => {
  await page.goto('/advertisements/create', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveURL(/\/auth\/login/);
  await expect(page.getByRole('heading', { name: 'Вход в аккаунт' })).toBeVisible();
});

test('C4: цена выше максимума отклоняется, форма и значения сохраняются', async ({ authedPage }) => {
  const page = authedPage;
  const createAdPage = new CreateAdPage(page);

  const title = uniqueTitle('Цена');
  await createAdPage.open();
  await createAdPage.fillTitle(title);
  await createAdPage.fillDescription('Описание для проверки цены');
  await createAdPage.uploadPhoto('assets/test-photo.png');
  await createAdPage.enableQuantity();
  await createAdPage.fillQuantity(2);
  await createAdPage.fillPrice(1_000_001);
  await createAdPage.submit();

  await expect(createAdPage.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  // Создание не выполнилось: форма открыта, введённые значения сохранены.
  await expect(page).toHaveURL(/\/advertisements\/create/);
  await expect(createAdPage.titleInput).toHaveValue(title);
  await expect(createAdPage.priceInput).toHaveValue('1000001');
  await expect(createAdPage.quantityInput).toHaveValue('2');
});

test('C5: количество выше максимума отклоняется, форма и значения сохраняются', async ({ authedPage }) => {
  const page = authedPage;
  const createAdPage = new CreateAdPage(page);

  const title = uniqueTitle('Количество');
  await createAdPage.open();
  await createAdPage.fillTitle(title);
  await createAdPage.fillDescription('Описание для проверки количества');
  await createAdPage.uploadPhoto('assets/test-photo.png');
  await createAdPage.fillPrice(1234);
  await createAdPage.enableQuantity();
  await createAdPage.fillQuantity(101);
  await createAdPage.submit();

  await expect(createAdPage.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(page).toHaveURL(/\/advertisements\/create/);
  await expect(createAdPage.titleInput).toHaveValue(title);
  await expect(createAdPage.priceInput).toHaveValue('1234');
  await expect(createAdPage.quantityInput).toHaveValue('101');
});
