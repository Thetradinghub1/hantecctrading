export interface ExpertTrader {
  _id: string;
  createdAt: string;
  name: string;
  description: string;
  specialization: string;
  active: boolean;
  updatedBy: string;
  mode: "simulation";
}
export interface ExpertFollowing {
  _id: string;
  createdAt: string;
  userId: string;
  traderId: string;
}
