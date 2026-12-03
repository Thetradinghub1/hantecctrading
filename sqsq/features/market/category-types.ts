export const MARKET_CATEGORIES = [
  "FOREX",
  "XAUUSD",
  "BTCUSD",
  "ELITE 1",
  "Commodities",
] as const;

export type MarketCategory = (typeof MARKET_CATEGORIES)[number];

export interface CategoryMarketPrice {
  category: MarketCategory;
  price: number;
  change: number;
  updatedAt: string;
}
