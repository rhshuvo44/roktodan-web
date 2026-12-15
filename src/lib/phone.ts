/**
 * Mirrors backend `normalizeBangladeshPhone` (roktodan-backend/src/common/utils/phone.ts).
 * Accepts 01XXXXXXXXX, 8801XXXXXXXXX, +8801XXXXXXXXX -> +8801XXXXXXXXX
 */
export function normalizeBangladeshPhone(input: string): string | null {
  const cleaned = input.replace(/[\s-]/g, '');
  if (/^01\d{9}$/.test(cleaned)) {
    return `+880${cleaned.slice(1)}`;
  }
  if (/^8801\d{9}$/.test(cleaned)) {
    return `+${cleaned}`;
  }
  if (/^\+8801\d{9}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function isValidBangladeshPhone(input: string): boolean {
  return normalizeBangladeshPhone(input) !== null;
}
