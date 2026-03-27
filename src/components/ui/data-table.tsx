export interface DataColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  emptyMessage,
}: {
  columns: DataColumn<T>[];
  rows: T[];
  emptyMessage: string;
}) {
  if (rows.length === 0) {
    return <div className="rounded-[24px] border border-dashed border-stone-300 bg-white/70 px-4 py-10 text-center text-sm text-stone-500">{emptyMessage}</div>;
  }

  return (
    <div className="overflow-hidden rounded-[24px] border border-[rgba(32,26,18,0.08)] bg-white/85 shadow-[0_18px_35px_rgba(24,20,16,0.05)]">
      <div className="flex items-center justify-between border-b border-[rgba(32,26,18,0.08)] bg-[#f8f4ec] px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-stone-500">
        <span>{rows.length} registros</span>
        <span>Vista operativa</span>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[rgba(32,26,18,0.08)] text-left text-sm">
          <thead className="bg-[#fcfaf5]">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(32,26,18,0.06)]">
            {rows.map((row, index) => (
              <tr key={index} className="align-top transition hover:bg-[#faf6ee]">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-4 text-stone-700">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[rgba(32,26,18,0.08)] bg-white px-4 py-3 text-sm text-stone-500">
        <span>Encabezados claros y lectura rapida.</span>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-[rgba(32,26,18,0.08)] bg-[#f8f4ec] px-3 py-1 text-xs font-semibold text-stone-600">1</span>
          <span className="text-xs uppercase tracking-[0.12em]">Pagina unica</span>
        </div>
      </div>
    </div>
  );
}
