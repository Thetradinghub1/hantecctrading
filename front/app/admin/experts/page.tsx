import { Suspense } from "react";
import ExpertsScreen from "@/screens/admin/expertsScreen/ExpertsScreen";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
export default function Page() {
  return (
    <Suspense
      fallback={<LoadingIndicator label="Loading experts…" className="p-6" />}
    >
      <ExpertsScreen />
    </Suspense>
  );
}
