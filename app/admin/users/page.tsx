import { Suspense } from "react";
import UsersScreen from "@/screens/admin/usersScreen/UsersScreen";
import LoadingIndicator from "@/shared/ui/LoadingIndicator";
export default function Page() {
  return (
    <Suspense
      fallback={<LoadingIndicator label="Loading users…" className="p-6" />}
    >
      <UsersScreen />
    </Suspense>
  );
}
