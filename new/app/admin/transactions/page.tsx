import { Suspense } from "react";
import TransactionsScreen from "@/screens/admin/transactionsScreen/TransactionsScreen";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
export default function Page() {
  return (
    <Suspense
      fallback={<LoadingIndicator label="Loading transactions…" className="p-6" />}
    >
      <TransactionsScreen />
    </Suspense>
  );
}
