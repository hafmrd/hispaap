"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Viaje, ViajeInput } from "@/types/database";

export async function getViajes(options?: {
  desde?: string;
  hasta?: string;
  camionId?: string;
  choferId?: string;
  clienteId?: string;
  suplidorId?: string;
}): Promise<Viaje[]> {
  const supabase = await createClient();
  let query = supabase
    .from("viajes")
    .select(
      "*, suplidor:suplidor_id(*), cliente:cliente_id(*), camion:camion_id(*), chofer:chofer_id(*)"
    )
    .order("fecha", { ascending: false });

  if (options?.desde) query = query.gte("fecha", options.desde);
  if (options?.hasta) query = query.lte("fecha", options.hasta);
  if (options?.camionId) query = query.eq("camion_id", options.camionId);
  if (options?.choferId) query = query.eq("chofer_id", options.choferId);
  if (options?.clienteId) query = query.eq("cliente_id", options.clienteId);
  if (options?.suplidorId) query = query.eq("suplidor_id", options.suplidorId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getViaje(id: string): Promise<Viaje | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("viajes")
    .select(
      "*, suplidor:suplidor_id(*), cliente:cliente_id(*), camion:camion_id(*), chofer:chofer_id(*)"
    )
    .eq("id", id)
    .single();
  if (error) return null;
  return data;
}

export async function createViaje(input: ViajeInput): Promise<Viaje> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("viajes")
    .insert(input)
    .select(
      "*, suplidor:suplidor_id(*), cliente:cliente_id(*), camion:camion_id(*), chofer:chofer_id(*)"
    )
    .single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("No se pudo crear el viaje");
  revalidatePath("/viajes");
  return data;
}

export async function deleteViaje(id: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("viajes").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/viajes");
}
