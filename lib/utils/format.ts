import { format, parseISO, isValid } from "date-fns";
import { es } from "date-fns/locale";

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  if (!isValid(date)) return "—";
  return format(date, "dd/MM/yyyy", { locale: es });
}

export function formatCurrency(value?: number | string | null): string {
  if (value === undefined || value === null || value === "") return "—";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "—";
  return new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatNumber(
  value?: number | string | null,
  decimals = 2
): string {
  if (value === undefined || value === null || value === "") return "—";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (Number.isNaN(num)) return "—";
  return new Intl.NumberFormat("es-DO", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatKmPerGalon(value?: number | string | null): string {
  return `${formatNumber(value, 2)} km/gal`;
}

export function inputDate(value?: string | Date | null): string {
  if (!value) return "";
  const date = typeof value === "string" ? parseISO(value) : value;
  if (!isValid(date)) return "";
  return format(date, "yyyy-MM-dd");
}

export function todayInput(): string {
  return format(new Date(), "yyyy-MM-dd");
}
