export type TipoPropiedad = "propio" | "tercero";
export type UserRole = "admin" | "operador";

export interface Suplidor {
  id: string;
  nombre: string;
  rnc?: string | null;
  contacto?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  notas?: string | null;
  activo: boolean;
  created_at: string;
}

export type SuplidorInput = Omit<Suplidor, "id" | "created_at">;

export interface Cliente {
  id: string;
  nombre: string;
  rnc?: string | null;
  contacto?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  notas?: string | null;
  activo: boolean;
  created_at: string;
}

export type ClienteInput = Omit<Cliente, "id" | "created_at">;

export interface Camion {
  id: string;
  ficha: string;
  marca?: string | null;
  modelo?: string | null;
  chasis?: string | null;
  placa?: string | null;
  tipo_propiedad: TipoPropiedad;
  cama_largo?: number | null;
  cama_ancho?: number | null;
  cama_profundidad?: number | null;
  volumen_m3?: number | null;
  activo: boolean;
  created_at: string;
}

export type CamionInput = Omit<Camion, "id" | "volumen_m3" | "created_at">;

export interface Chofer {
  id: string;
  nombre: string;
  apellido?: string | null;
  cedula?: string | null;
  licencia_numero?: string | null;
  licencia_categoria?: string | null;
  licencia_vencimiento?: string | null;
  activo: boolean;
  created_at: string;
}

export type ChoferInput = Omit<Chofer, "id" | "created_at">;

export interface RutaDistancia {
  id: string;
  suplidor_id: string;
  cliente_id: string;
  distancia_km: number;
  created_at: string;
  suplidor?: Suplidor;
  cliente?: Cliente;
}

export type RutaDistanciaInput = Omit<RutaDistancia, "id" | "created_at" | "suplidor" | "cliente">;

export interface Viaje {
  id: string;
  numero_conduce: string;
  fecha: string;
  suplidor_id: string;
  cliente_id: string;
  camion_id: string;
  chofer_id: string;
  distancia_km?: number | null;
  volumen_despachado_m3?: number | null;
  tarifa_chofer?: number | null;
  tarifa_cliente?: number | null;
  notas?: string | null;
  created_at: string;
  suplidor?: Suplidor;
  cliente?: Cliente;
  camion?: Camion;
  chofer?: Chofer;
}

export type ViajeInput = Omit<Viaje, "id" | "numero_conduce" | "distancia_km" | "created_at" | "suplidor" | "cliente" | "camion" | "chofer">;

export interface Combustible {
  id: string;
  fecha: string;
  camion_id: string;
  galones: number;
  created_at: string;
  camion?: Camion;
}

export type CombustibleInput = Omit<Combustible, "id" | "created_at" | "camion">;

export interface Profile {
  id: string;
  email?: string | null;
  full_name?: string | null;
  role: UserRole;
  created_at: string;
}
