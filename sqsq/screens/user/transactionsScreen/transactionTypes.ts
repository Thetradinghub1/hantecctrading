export type TransactionType =
  "Deposit" | "Withdrawal" | "AdminCredit" | "AdminDebit" | "Investment" | "Copy Trade";

export type TransactionStatus = "Pending" | "Approved" | "Rejected";

export type Transaction = {
  id: string;
  type: TransactionType;
  amountLabel: string;
  amountUsd: number | null;
  asset: string;
  status: TransactionStatus;
  createdAt: string;
};