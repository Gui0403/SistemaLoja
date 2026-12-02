import type { ReactNode } from "react";

interface DataTableProps {
  title: string;
  headers: string[];
  children: ReactNode;
  actionButton?: ReactNode;
}

export function DataTable({ title, headers, children, actionButton }: DataTableProps) {
  return (
    <section className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-gray-800">{title}</h2>
        {actionButton}
      </div>
      <div className="overflow-auto">
        <table aria-label={title} className="w-full text-left text-sm [&_td]:px-2 [&_td]:py-3">
          <thead className="bg-white">
            <tr className="border-b border-gray-100">
              {headers.map((header) => (
                <th scope="col" key={header} className="px-2 pb-3 text-xs font-semibold text-gray-600">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">{children}</tbody>
        </table>
      </div>
    </section>
  );
}
