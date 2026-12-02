interface QueryErrorProps {
  message: string;
  retry: () => void;
  isFetching: boolean;
}

export function QueryError({ message, retry, isFetching }: QueryErrorProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-800">
      <p role="alert">{message}</p>
      <button
        type="button"
        disabled={isFetching}
        onClick={retry}
        className="rounded-md border border-red-200 bg-white px-3 py-1.5 font-semibold hover:bg-red-100 disabled:opacity-60"
      >
        {isFetching ? "Tentando novamente…" : "Tentar novamente"}
      </button>
    </div>
  );
}
