import { ProtectedPage } from "../../components/ProtectedPage";
import NovoProduto from "./NovoProduto";

export default function Page() {
  return (
    <ProtectedPage>
      <NovoProduto />
    </ProtectedPage>
  );
}
