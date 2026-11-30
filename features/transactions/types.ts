export interface Transaction {
  _id: string;
  createdAt: string;
  userId: string;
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
