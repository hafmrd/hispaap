"use server";

import { createClient } from "@/lib/supabase/server";

export async function getViajesPorDia(desde: string, hasta: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("viajes")
    .select("fecha, volumen_despachado_m3")
    .gte("fecha", desde)
    .lte("fecha", hasta)
    .order("fecha");

  if (error) throw new Error(error.message);

  const map = new Map<string, { fecha: string; viajes: number; m3: number }>();
  for (const row of data ?? []) {
    const existing = map.get(row.fecha);
    if (existing) {
      existing.viajes += 1;
      existing.m3 += row.volumen_despachado_m3 ?? 0;
    } else {
      map.set(row.fecha, {
        fecha: row.fecha,
        viajes: 1,
        m3: row.volumen_despachado_m3 ?? 0,
      });
    }
  }
  return Array.from(map.values());
}

export async function getCombustiblePorDia(desde: string, hasta: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("combustible")
    .select("fecha, galones")
    .gte("fecha", desde)
    .lte("fecha", hasta)
    .order("fecha");

  if (error) throw new Error(error.message);

  const map = new Map<string, { fecha: string; galones: number }>();
  for (const row of data ?? []) {
    const existing = map.get(row.fecha);
    if (existing) {
      existing.galones += row.galones ?? 0;
    } else {
      map.set(row.fecha, { fecha: row.fecha, galones: row.galones ?? 0 });
    }
  }
  return Array.from(map.values());
}

export async function getEficienciaPorCamion() {
  const supabase = await createClient();
  const { data: camiones, error: camionesError } = await supabase
    .from("camiones")
    .select("id, ficha");
  if (camionesError) throw new Error(camionesError.message);

  const result = [];
  for (const camion of camiones ?? []) {
    const { data: viajes } = await supabase
      .from("viajes")
      .select("distancia_km")
      .eq("camion_id", camion.id);
    const { data: combustible } = await supabase
      .from("combustible")
      .select("galones")
      .eq("camion_id", camion.id);

    const km = (viajes ?? []).reduce((s, v) => s + (v.distancia_km ?? 0), 0);
    const gal = (combustible ?? []).reduce((s, c) => s + (c.galones ?? 0), 0);

    if (gal > 0) {
      result.push({ ficha: camion.ficha, km, gal, eficiencia: km / gal });
    }
  }
  return result;
}
