import { redirect } from "next/navigation";
import { readAccount } from "../server/session";
import { AccountProvider } from "./AccountProvider";

export async function ProtectedPage({ children }: { children: React.ReactNode }) {
  let account;
  try {
    account = await readAccount();
  } catch {
    return (
      <main className="mx-auto max-w-lg p-8">
        <h1 className="mb-2 text-xl font-bold">Não foi possível verificar sua sessão</h1>
        <p>Tente recarregar a página em alguns instantes.</p>
      </main>
    );
  }

  if (!account) redirect("/login");
  return <AccountProvider account={account}>{children}</AccountProvider>;
}
