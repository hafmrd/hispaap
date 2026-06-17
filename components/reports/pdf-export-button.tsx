"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileDownIcon, Loader2Icon } from "lucide-react";

interface PdfExportButtonProps {
  html: string;
  filename?: string;
}

export function PdfExportButton({
  html,
  filename = "reporte.pdf",
}: PdfExportButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const response = await fetch("/api/reports/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ html, filename }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Error al generar PDF");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al descargar PDF");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="outline" onClick={handleClick} disabled={loading}>
      {loading ? (
        <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <FileDownIcon className="mr-2 h-4 w-4" />
      )}
      Exportar PDF
    </Button>
  );
}
