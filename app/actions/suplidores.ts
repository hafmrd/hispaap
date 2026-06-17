"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Suplidor, SuplidorInput } from "@/types/database";

export async function getSuplidores(activos?: boolean): Promise<Suplidor[]> {
  const supabase = await createClient();
  let query = supabase.from("suplidores").select("*").order("nombre");
  if (activos !== undefined) query = query.eq("activo", activos);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getSuplidor(id: string): Promise<Suplidor | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suplidores")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data;
}

export async function createSuplidor(input: SuplidorInput): Promise<Suplidor> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suplidores")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo crear el suplidor");
  revalidatePath("/suplidores");
  return data;
}

export async function updateSuplidor(
  id: string,
  input: Partial<SuplidorInput>
): Promise<Suplidor> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suplidores")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo actualizar el suplidor");
  revalidatePath("/suplidores");
  return data;
}

export async function deleteSuplidor(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("suplidores").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/suplidores");
}
