export type Asset = "BTC" | "ETH" | "USDT";
export interface Wallet {
  asset: Asset;
  available: string;
  reserved: string;
  invested: string;
  availableUsdDemo: string;
}
