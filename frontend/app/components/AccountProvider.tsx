"use client";

import { useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect } from "react";
import { api, redirectToLogin } from "../services/api";
import type { Account } from "../types/account";

const AccountContext = createContext<Account | null>(null);

export function AccountProvider({ account, children }: { account: Account; children: React.ReactNode }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const verify = () => {
      if (!document.hidden) void api.get("/auth/me").catch(() => {});
    };

    const onExpired = () => queryClient.clear();
    const onRestore = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    const interval = window.setInterval(verify, 60_000);
    document.addEventListener("visibilitychange", verify);
    window.addEventListener("pageshow", onRestore);
    window.addEventListener("loja:session-expired", onExpired);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", verify);
      window.removeEventListener("pageshow", onRestore);
      window.removeEventListener("loja:session-expired", onExpired);
    };
  }, [queryClient]);

  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const account = useContext(AccountContext);
  const queryClient = useQueryClient();
  if (!account) throw new Error("Página operacional sem sessão.");

  return {
    account,
    logout: async () => {
      await api.post("/auth/logout");
      queryClient.clear();
      redirectToLogin();
    },
  };
}
