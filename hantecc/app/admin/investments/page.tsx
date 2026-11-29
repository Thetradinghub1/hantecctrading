import { Suspense } from "react";
import TradesScreen from "@/screens/admin/tradesScreen/TradesScreen";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
export default function Page() {
  return (
    <Suspense
      fallback={<LoadingIndicator label="Loading trades…" className="p-6" />}
    >
      <TradesScreen />
    </Suspense>
  );
}
