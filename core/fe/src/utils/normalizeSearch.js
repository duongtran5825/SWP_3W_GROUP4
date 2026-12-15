/** Chuẩn hóa từ khóa tiếng Việt để tìm không phân biệt dấu và chữ hoa. */
export const normalizeSearch = (value) =>
  value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim();
