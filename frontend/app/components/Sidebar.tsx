"use client";

import {
  LayoutDashboard, Package, ShoppingCart, Database, BarChart3, TrendingUp,
  FileText, Settings, LogIn,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: Package, label: "Produtos", path: "/produtos" },
  { icon: ShoppingCart, label: "Vendas", path: "/vendas" },
  { icon: Database, label: "Estoque", path: "/estoque" },
  { icon: BarChart3, label: "Faturamento", path: "/faturamento" },
  { icon: TrendingUp, label: "Lucro", path: "/lucro" },
  { icon: FileText, label: "Relatórios", path: "/relatorios" },
  { icon: Settings, label: "Configurações", path: "/configuracoes" },
];

const linkClass = "flex items-center gap-3 rounded-lg p-3 text-gray-600 transition-colors hover:bg-blue-50";

export function Sidebar({ isOpen }: { isOpen: boolean }) {
  const pathname = usePathname();

  return (
    <aside
      id="loja-sidebar"
      className={`fixed z-50 flex h-full flex-col border-r border-gray-200 bg-white p-4 transition-all duration-300 ${isOpen ? "w-20 sm:w-64" : "w-16 sm:w-20"}`}
    >
      <div className="mb-10 flex items-center px-1">
        <div className="rounded bg-blue-600 p-1.5 text-xs font-bold text-white">LG</div>
        {isOpen && (
          <div className="ml-3 hidden sm:block">
            <p className="text-sm font-bold leading-none text-gray-800">Loja Gestão</p>
            <p className="text-xs text-gray-500">Sistema de Vendas</p>
          </div>
        )}
      </div>

      <nav aria-label="Menu principal" className="flex-1 space-y-1 overflow-y-auto">
        {menuItems.map(({ icon: Icon, label, path }) => {
          const active = pathname === path || (path !== "/" && pathname.startsWith(`${path}/`));
          return (
            <Link
              key={path}
              href={path}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`${linkClass} ${active ? "bg-blue-600 text-white shadow-md hover:bg-blue-700" : ""}`}
            >
              <Icon size={20} className="shrink-0" aria-hidden="true" />
              {isOpen && <span className="hidden whitespace-nowrap text-sm font-medium sm:inline">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t pt-4">
        <Link href="/login" aria-label="Acessar conta" className={linkClass}>
          <LogIn size={20} className="shrink-0" aria-hidden="true" />
          {isOpen && <span className="hidden whitespace-nowrap text-sm font-medium sm:inline">Acessar conta</span>}
        </Link>
      </div>
    </aside>
  );
}