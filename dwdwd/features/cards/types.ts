export type CardBrand = "Visa" | "Mastercard" | "Amex" | "Discover" | "Other";

/** What the server keeps: display details only, never the number or CVV. */
export interface SavedCard {
  _id: string;
  createdAt: string;
  brand: CardBrand;
  last4: string;
  expMonth: number;
  expYear: number;
  holderName: string;
  isDefault: boolean;
}

export interface AddCardInput {
  brand: CardBrand;
  last4: string;
  expMonth: number;
  expYear: number;
  holderName: string;
}

export interface CardTopUpResult {
  id: string;
  amountUSD: string;
  status: "approved";
  label: string;
}
