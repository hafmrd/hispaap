"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatDate } from "@/lib/utils/format";

interface ViajesChartProps {
  data: { fecha: string; viajes: number; m3: number }[];
}

export function ViajesChart({ data }: ViajesChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="fecha"
          tickFormatter={(value) => formatDate(value)}
          tick={{ fontSize: 12 }}
        />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip
          formatter={(value, name) => [
            name === "viajes" ? value : `${value} m³`,
            name === "viajes" ? "Viajes" : "m³ despachados",
          ]}
          labelFormatter={(label) => formatDate(label as string)}
        />
        <Bar dataKey="viajes" name="Viajes" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
        <Bar dataKey="m3" name="m³" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
