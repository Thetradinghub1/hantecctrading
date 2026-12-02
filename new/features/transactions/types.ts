export interface Transaction {
  _id: string;
  createdAt: string;
  updatedAt?: string;
  userId: string;
  accountName?: string | null;
  asset: string;
  amount?: string;
  amountUSD?: string;
  balanceDeltaUSD?: string;
  kind: string;
  reference: string;
  operation: string;
  delta?: Record<string, string>;
  status: string;
  mode: "simulation";
}

export interface TransactionResponse extends Transaction {
  accountName: string | null;
  amount: string;
  amountUSD: string;
  delta: Record<string, string>;
  status: "completed";
}
