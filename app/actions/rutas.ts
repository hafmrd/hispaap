"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { RutaDistancia, RutaDistanciaInput } from "@/types/database";

export async function getRutas(): Promise<RutaDistancia[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rutas_distancia")
    .select("*, suplidor:suplidor_id(*), cliente:cliente_id(*)")
    .order("created_at");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getRutaPorCombinacion(
  suplidorId: string,
  clienteId: string
): Promise<RutaDistancia | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rutas_distancia")
    .select("*")
    .eq("suplidor_id", suplidorId)
    .eq("cliente_id", clienteId)
    .single();
  if (error) return null;
  return data;
}

export async function createRuta(
  input: RutaDistanciaInput
): Promise<RutaDistancia> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rutas_distancia")
    .insert(input)
    .select("*, suplidor:suplidor_id(*), cliente:cliente_id(*)")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo crear la ruta");
  revalidatePath("/rutas");
  return data;
}

export async function updateRuta(
  id: string,
  input: Partial<RutaDistanciaInput>
): Promise<RutaDistancia> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rutas_distancia")
    .update(input)
    .eq("id", id)
    .select("*, suplidor:suplidor_id(*), cliente:cliente_id(*)")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo actualizar la ruta");
  revalidatePath("/rutas");
  return data;
}

export async function deleteRuta(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("rutas_distancia").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/rutas");
}
