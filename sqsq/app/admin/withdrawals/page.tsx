import { Suspense } from "react";
import WithdrawalsScreen from "@/screens/admin/withdrawalsScreen/WithdrawalsScreen";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
export default function Page() {
  return (
    <Suspense
      fallback={<LoadingIndicator label="Loading withdrawals…" className="p-6" />}
    >
      <WithdrawalsScreen />
    </Suspense>
  );
}
