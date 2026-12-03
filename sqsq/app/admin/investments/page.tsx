import { Suspense } from "react";
import InvestmentsScreen from "@/screens/admin/investmentsScreen/InvestmentsScreen";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
export default function Page() {
  return (
    <Suspense
      fallback={<LoadingIndicator label="Loading investments…" className="p-6" />}
    >
      <InvestmentsScreen />
    </Suspense>
  );
}
