export type WithdrawalAsset = "BTC" | "ETH" | "USDT";

export type WithdrawalRequest = {
  fullName: string;
  phone: string;
  asset: WithdrawalAsset;
  network: string;
  amountUsd: number;
  payoutAddress: string;
};

export type WithdrawalConfig = {
  availableBalanceUsd: number;
  balancesUsd?: Partial<Record<WithdrawalAsset, number>>;
  fullName: string;
  phone: string;
};
