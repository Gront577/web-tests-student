export function uniqueTitle(prefix = 'Объявление') {
  return `${prefix} ${Date.now()}`;
}

export function formatPrice(amount) {
  // Intl.NumberFormat разделяет разряды неразрывным пробелом (U+00A0),
  // приводим его к обычному пробелу для наглядных проверок.
  return `${new Intl.NumberFormat('ru-RU').format(amount).replace(/\u00a0/g, ' ')} ₽`;
}
