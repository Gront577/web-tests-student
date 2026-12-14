import { test as base, expect } from './auth.fixture.js';
import { login } from '../helpers/auth.js';
import { loadCredentials } from '../configs/environment.js';
import { createAdvertisement, deleteIfOwned } from '../helpers/advertisements.js';

export const test = base.extend({
  api: async ({ request }, use) => {
    const { token, user } = await login(request, loadCredentials());
    const createdIds = [];

    const api = {
      user,
      async createAdvertisement(data) {
        const advertisement = await createAdvertisement(request, token, data);
        createdIds.push(advertisement.id);
        return advertisement;
      },
      trackId(id) {
        createdIds.push(id);
      },
    };

    await use(api);

    // Очистка выполняется после теста, в том числе после падения проверки.
    // Удаляются только объявления, созданные этим тестом, и только после проверки владельца.
    for (const id of createdIds) {
      await deleteIfOwned(request, token, user.id, id);
    }
  },
});

export { expect };
