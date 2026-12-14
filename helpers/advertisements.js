import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export async function createAdvertisement(request, token, { title, description, price, quantity }) {
  const photoBuffer = await readFile(photoPath);
  const response = await request.post('/api/v1/advertisement', {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title,
      description,
      price: String(price),
      quantity: String(quantity),
      photos: { name: 'test-photo.png', mimeType: 'image/png', buffer: photoBuffer },
    },
  });
  if (!response.ok()) {
    throw new Error(`Не удалось создать объявление через API: ${response.status()}`);
  }
  return response.json();
}

export async function getAdvertisement(request, id) {
  const response = await request.get('/api/v1/advertisement', { params: { id } });
  if (!response.ok()) {
    return null;
  }
  return response.json();
}

export async function deleteIfOwned(request, token, userId, id) {
  try {
    const advertisement = await getAdvertisement(request, id);
    if (advertisement && advertisement.user_id === userId) {
      await request.delete('/api/v1/advertisement', {
        params: { id },
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch {
    // Ошибка очистки не должна ронять тест.
  }
}
