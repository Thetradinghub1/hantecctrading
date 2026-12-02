import type { CardBrand } from "@/features/cards/types";

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function detectBrand(number: string): CardBrand {
  const n = digitsOnly(number);
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "Amex";
  if (/^(6011|65|64[4-9])/.test(n)) return "Discover";
  return "Other";
}

export function cardLength(brand: CardBrand) {
  return brand === "Amex" ? 15 : 16;
}

export function cvvLength(brand: CardBrand) {
  return brand === "Amex" ? 4 : 3;
}

/** Groups digits as 4-4-4-4 (Amex: 4-6-5). */
export function formatCardNumber(value: string) {
  const n = digitsOnly(value);
  const brand = detectBrand(n);
  const digits = n.slice(0, cardLength(brand));
  if (brand === "Amex") {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter(Boolean)
      .join(" ");
  }
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

export function passesLuhn(number: string) {
  const n = digitsOnly(number);
  if (n.length < 12) return false;
  let sum = 0;
  let double = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let digit = Number(n[i]);
    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

/** Turns "1228" into "12/28" while typing. */
export function formatExpiry(value: string) {
  const n = digitsOnly(value).slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
}

export function parseExpiry(value: string) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return null;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { month, year };
}

export function isExpired(month: number, year: number) {
  const today = new Date();
  return year * 12 + month - 1 < today.getFullYear() * 12 + today.getMonth();
}
