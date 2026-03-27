"use client";

import { ReportRow } from "@/lib/types";

function toCsv(rows: ReportRow[]) {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  return [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((header) => `"${String(row[header] ?? "").replaceAll('"', '""')}"`)
        .join(","),
    ),
  ].join("\n");
}

export function ExportButton({ fileName, rows }: { fileName: string; rows: ReportRow[] }) {
  const handleDownload = () => {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button type="button" onClick={handleDownload} className="rounded-full border border-[rgba(32,26,18,0.12)] bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-brand hover:bg-[#fbf3de] hover:text-stone-950">
      Exportar CSV
    </button>
  );
}
