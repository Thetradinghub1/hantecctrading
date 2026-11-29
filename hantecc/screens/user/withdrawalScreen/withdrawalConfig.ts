import type { WithdrawalAsset, WithdrawalConfig } from "./withdrawalTypes";

export const initialWithdrawalConfig: WithdrawalConfig = {
  availableBalanceUsd: 0,
  fullName: "",
  phone: "",
};

export const withdrawalNetworks: Record<WithdrawalAsset, string[]> = {
  BTC: ["Bitcoin Native"],
  ETH: ["Ethereum (ERC20)"],
  USDT: ["TRON (TRC20)"],
};
