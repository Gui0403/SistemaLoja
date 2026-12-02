import { ProtectedPage } from "../components/ProtectedPage";
import Produtos from "./Produtos";

export default function Page() {
  return (
    <ProtectedPage>
      <Produtos />
    </ProtectedPage>
  );
}
