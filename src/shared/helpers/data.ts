/**
 * Преобразует дату из DD.MM.YYYY в объект Date для сравнения.
 * @param dateStr Строка даты в формате DD.MM.YYYY.
 * @returns Объект Date.
 */
export const parseDate = (dateStr: string): Date => {
  const [day, month, year] = dateStr.split(".").map(Number);
  return new Date(year, month - 1, day);
};