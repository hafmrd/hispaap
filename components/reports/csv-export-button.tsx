"use client";

import { Button } from "@/components/ui/button";
import { FileSpreadsheetIcon } from "lucide-react";
import { downloadCsv, type ReportRow } from "@/lib/utils/reports";

interface CsvExportButtonProps {
  rows: ReportRow[];
  filename?: string;
}

export function CsvExportButton({
  rows,
  filename = "reporte.csv",
}: CsvExportButtonProps) {
  return (
    <Button
      variant="outline"
      onClick={() => downloadCsv(filename, rows)}
      disabled={rows.length === 0}
    >
      <FileSpreadsheetIcon className="mr-2 h-4 w-4" />
      Exportar CSV
    </Button>
  );
}
