export type AdminRow = {
  id: string;
  name: string;
  email?: string;
  amount?: number | null;
  asset?: string;
  network?: string;
  date: string;
  status: string;
  type?: string;
  detail?: string;
};

export function displayStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
