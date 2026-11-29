export type TransactionType =
  "Deposit" | "Withdrawal" | "Investment" | "Copy Trade";

export type TransactionStatus = "Pending" | "Successful" | "Failed";

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  asset: string;
  status: TransactionStatus;
  createdAt: string;
};
