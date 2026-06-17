"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Camion, CamionInput } from "@/types/database";

export async function getCamiones(activos?: boolean): Promise<Camion[]> {
  const supabase = await createClient();
  let query = supabase.from("camiones").select("*").order("ficha");
  if (activos !== undefined) query = query.eq("activo", activos);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getCamion(id: string): Promise<Camion | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("camiones")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data;
}

export async function createCamion(input: CamionInput): Promise<Camion> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("camiones")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo crear el camión");
  revalidatePath("/camiones");
  return data;
}

export async function updateCamion(
  id: string,
  input: Partial<CamionInput>
): Promise<Camion> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("camiones")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo actualizar el camión");
  revalidatePath("/camiones");
  return data;
}

export async function deleteCamion(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("camiones").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/camiones");
}
