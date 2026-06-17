"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Cliente, ClienteInput } from "@/types/database";

export async function getClientes(activos?: boolean): Promise<Cliente[]> {
  const supabase = await createClient();
  let query = supabase.from("clientes").select("*").order("nombre");
  if (activos !== undefined) query = query.eq("activo", activos);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getCliente(id: string): Promise<Cliente | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clientes")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data;
}

export async function createCliente(input: ClienteInput): Promise<Cliente> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clientes")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo crear el cliente");
  revalidatePath("/clientes");
  return data;
}

export async function updateCliente(
  id: string,
  input: Partial<ClienteInput>
): Promise<Cliente> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clientes")
    .update(input)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo actualizar el cliente");
  revalidatePath("/clientes");
  return data;
}

export async function deleteCliente(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("clientes").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/clientes");
}
