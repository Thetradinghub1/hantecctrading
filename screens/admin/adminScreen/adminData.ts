export type AdminRow = {
  id: string;
  name: string;
  accountName?: string | null;
  email?: string;
  amount?: number | null;
  amountDisplay?: string;
  asset?: string;
  ticker?: string;
  entryPrice?: string;
  currentMarketPrice?: string;
  netProfit?: string;
  roi?: string;
  priceUpdatedAt?: string;
  maturityTarget?: string;
  network?: string;
  date: string;
  status: string;
  type?: string;
  detail?: string;
};

export function displayStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
