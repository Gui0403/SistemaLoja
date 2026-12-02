export interface DashboardData {
    stats: {
        vendasHoje: { valor: number; quantidade: number };
        faturamentoMes: { valor: number; crescimento: number | null };
        estoque: number;
        lucro: number | null;
        ticketMedio: number;
    };
    produtosRecentes?: { id: string; nome: string; precoVenda: number | string; estoqueAtual: number }[];
    vendasRecentes?: { id: string; numeroVenda: string | number; total: number | string; dataVenda: string; status: string }[];
}
