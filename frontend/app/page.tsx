import { ProtectedPage } from "./components/ProtectedPage";
import Dashboard from "./Dashboard";

export default function Page() {
  return (
    <ProtectedPage>
      <Dashboard />
    </ProtectedPage>
  );
}
