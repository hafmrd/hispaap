"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Chofer, ChoferInput } from "@/types/database";

export async function getChoferes(activos?: boolean): Promise<Chofer[]> {
  const supabase = await createClient();
  let query = supabase.from("choferes").select("*").order("nombre");
  if (activos !== undefined) query = query.eq("activo", activos);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getChofer(id: string): Promise<Chofer | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("choferes")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data;
}

export async function createChofer(input: ChoferInput): Promise<Chofer> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("choferes")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo crear el chofer");
  revalidatePath("/choferes");
  return data;
}

export async function updateChofer(
  id: string,
  input: Partial<ChoferInput>
): Promise<Chofer> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("choferes")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo actualizar el chofer");
  revalidatePath("/choferes");
  return data;
}

export async function deleteChofer(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("choferes").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/choferes");
}
