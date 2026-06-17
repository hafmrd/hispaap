"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Combustible, CombustibleInput } from "@/types/database";

export async function getCombustible(options?: {
  desde?: string;
  hasta?: string;
  camionId?: string;
}): Promise<Combustible[]> {
  const supabase = await createClient();
  let query = supabase
    .from("combustible")
    .select("*, camion:camion_id(*)")
    .order("fecha", { ascending: false });

  if (options?.desde) query = query.gte("fecha", options.desde);
  if (options?.hasta) query = query.lte("fecha", options.hasta);
  if (options?.camionId) query = query.eq("camion_id", options.camionId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getSuministro(id: string): Promise<Combustible | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("combustible")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data;
}

export async function createCombustible(
  input: CombustibleInput
): Promise<Combustible> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("combustible")
    .insert(input)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo registrar el suministro");
  revalidatePath("/combustible");
  return data;
}

export async function updateCombustible(
  id: string,
  input: Partial<CombustibleInput>
): Promise<Combustible> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("combustible")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo actualizar el suministro");
  revalidatePath("/combustible");
  return data;
}

export async function deleteCombustible(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("combustible").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/combustible");
}
