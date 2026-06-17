import { z } from "zod";

export const suplidorSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio"),
  rnc: z.string().optional(),
  contacto: z.string().optional(),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
  notas: z.string().optional(),
  activo: z.boolean().default(true),
});

export const clienteSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio"),
  rnc: z.string().optional(),
  contacto: z.string().optional(),
  telefono: z.string().optional(),
  direccion: z.string().optional(),
  notas: z.string().optional(),
  activo: z.boolean().default(true),
});

export const camionSchema = z.object({
  ficha: z.string().min(1, "La ficha es obligatoria"),
  marca: z.string().optional(),
  modelo: z.string().optional(),
  chasis: z.string().optional(),
  placa: z.string().optional(),
  tipo_propiedad: z.enum(["propio", "tercero"]).default("propio"),
  cama_largo: z.coerce.number().nonnegative().optional(),
  cama_ancho: z.coerce.number().nonnegative().optional(),
  cama_profundidad: z.coerce.number().nonnegative().optional(),
  activo: z.boolean().default(true),
});

export const choferSchema = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio"),
  apellido: z.string().optional(),
  cedula: z.string().optional(),
  licencia_numero: z.string().optional(),
  licencia_categoria: z.string().optional(),
  licencia_vencimiento: z.string().optional(),
  activo: z.boolean().default(true),
});

export const rutaDistanciaSchema = z.object({
  suplidor_id: z.string().uuid("Debe seleccionar un suplidor"),
  cliente_id: z.string().uuid("Debe seleccionar un cliente"),
  distancia_km: z.coerce.number().positive("La distancia debe ser mayor a 0"),
});

export const viajeSchema = z.object({
  fecha: z.string().min(1, "La fecha es obligatoria"),
  suplidor_id: z.string().uuid("Debe seleccionar un suplidor"),
  cliente_id: z.string().uuid("Debe seleccionar un cliente"),
  camion_id: z.string().uuid("Debe seleccionar un camión"),
  chofer_id: z.string().uuid("Debe seleccionar un chofer"),
  volumen_despachado_m3: z.coerce.number().nonnegative().optional(),
  tarifa_chofer: z.coerce.number().nonnegative().optional(),
  tarifa_cliente: z.coerce.number().nonnegative().optional(),
  notas: z.string().optional(),
});

export const combustibleSchema = z.object({
  fecha: z.string().min(1, "La fecha es obligatoria"),
  camion_id: z.string().uuid("Debe seleccionar un camión"),
  galones: z.coerce.number().positive("Los galones deben ser mayores a 0"),
});

export type SuplidorFormData = z.infer<typeof suplidorSchema>;
export type ClienteFormData = z.infer<typeof clienteSchema>;
export type CamionFormData = z.infer<typeof camionSchema>;
export type ChoferFormData = z.infer<typeof choferSchema>;
export type RutaDistanciaFormData = z.infer<typeof rutaDistanciaSchema>;
export type ViajeFormData = z.infer<typeof viajeSchema>;
export type CombustibleFormData = z.infer<typeof combustibleSchema>;
