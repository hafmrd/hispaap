"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { viajeSchema, type ViajeFormData } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/client";
import { getRutaPorCombinacion, createRuta } from "@/app/actions/rutas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2Icon, AlertTriangleIcon, MapPinIcon } from "lucide-react";
import type { Suplidor, Cliente, Camion, Chofer } from "@/types/database";
import { todayInput, formatNumber } from "@/lib/utils/format";

interface ViajeFormProps {
  onSubmit: (data: ViajeFormData) => Promise<void>;
}

export function ViajeForm({ onSubmit }: ViajeFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [distancia, setDistancia] = useState<number | null>(null);
  const [sinRuta, setSinRuta] = useState(false);
  const [nuevaDistancia, setNuevaDistancia] = useState("");
  const [guardandoRuta, setGuardandoRuta] = useState(false);

  const [suplidores, setSuplidores] = useState<Suplidor[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [camiones, setCamiones] = useState<Camion[]>([]);
  const [choferes, setChoferes] = useState<Chofer[]>([]);
  const [cargandoListas, setCargandoListas] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ViajeFormData>({
    resolver: zodResolver(viajeSchema) as Resolver<ViajeFormData>,
    defaultValues: {
      fecha: todayInput(),
      suplidor_id: "",
      cliente_id: "",
      camion_id: "",
      chofer_id: "",
      volumen_despachado_m3: undefined,
      tarifa_chofer: undefined,
      tarifa_cliente: undefined,
      notas: "",
    },
  });

  const suplidorId = watch("suplidor_id") ?? "";
  const clienteId = watch("cliente_id") ?? "";
  const camionId = watch("camion_id") ?? "";
  const choferId = watch("chofer_id") ?? "";

  // Cargar listas de maestros
  useEffect(() => {
    async function cargar() {
      const supabase = createClient();
      const [s, c, cam, ch] = await Promise.all([
        supabase.from("suplidores").select("*").eq("activo", true).order("nombre"),
        supabase.from("clientes").select("*").eq("activo", true).order("nombre"),
        supabase.from("camiones").select("*").eq("activo", true).order("ficha"),
        supabase.from("choferes").select("*").eq("activo", true).order("nombre"),
      ]);
      setSuplidores((s.data as Suplidor[]) ?? []);
      setClientes((c.data as Cliente[]) ?? []);
      setCamiones((cam.data as Camion[]) ?? []);
      setChoferes((ch.data as Chofer[]) ?? []);
      setCargandoListas(false);
    }
    cargar();
  }, []);

  // Resolver distancia cuando cambia suplidor o cliente
  useEffect(() => {
    if (!suplidorId || !clienteId) {
      setDistancia(null);
      setSinRuta(false);
      return;
    }

    async function resolverDistancia() {
      const ruta = await getRutaPorCombinacion(suplidorId, clienteId);
      if (ruta) {
        setDistancia(ruta.distancia_km);
        setSinRuta(false);
      } else {
        setDistancia(null);
        setSinRuta(true);
      }
    }

    resolverDistancia();
  }, [suplidorId, clienteId]);

  async function handleCrearRuta() {
    const km = parseFloat(nuevaDistancia);
    if (Number.isNaN(km) || km <= 0) {
      toast.error("Ingrese una distancia válida mayor a 0");
      return;
    }

    setGuardandoRuta(true);
    try {
      await createRuta({
        suplidor_id: suplidorId,
        cliente_id: clienteId,
        distancia_km: km,
      });
      setDistancia(km);
      setSinRuta(false);
      setNuevaDistancia("");
      toast.success("Ruta creada correctamente");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al crear ruta");
    } finally {
      setGuardandoRuta(false);
    }
  }

  const submitHandler: SubmitHandler<ViajeFormData> = (data) => {
    startTransition(async () => {
      try {
        await onSubmit(data);
        toast.success("Viaje registrado correctamente");
        router.push("/viajes");
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Error al guardar viaje");
      }
    });
  };

  if (cargandoListas) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <Loader2Icon className="mx-auto h-6 w-6 animate-spin" />
          Cargando maestros...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit(submitHandler)}>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fecha">Fecha *</Label>
              <Input id="fecha" type="date" {...register("fecha")} />
              {errors.fecha && (
                <p className="text-sm text-destructive">{errors.fecha.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="suplidor_id">Suplidor (origen) *</Label>
              <Select
                value={suplidorId}
                onValueChange={(value) => setValue("suplidor_id", value ?? "")}
              >
                <SelectTrigger id="suplidor_id">
                  <SelectValue placeholder="Seleccione suplidor" />
                </SelectTrigger>
                <SelectContent>
                  {suplidores.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.suplidor_id && (
                <p className="text-sm text-destructive">
                  {errors.suplidor_id.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cliente_id">Cliente (destino) *</Label>
              <Select
                value={clienteId}
                onValueChange={(value) => setValue("cliente_id", value ?? "")}
              >
                <SelectTrigger id="cliente_id">
                  <SelectValue placeholder="Seleccione cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clientes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.cliente_id && (
                <p className="text-sm text-destructive">
                  {errors.cliente_id.message}
                </p>
              )}
            </div>
          </div>

          {distancia !== null && (
            <div className="flex items-center gap-2 rounded-md border bg-muted px-4 py-3 text-sm">
              <MapPinIcon className="h-4 w-4 text-primary" />
              Distancia registrada:
              <span className="font-semibold">{formatNumber(distancia, 2)} km</span>
            </div>
          )}

          {sinRuta && suplidorId && clienteId && (
            <Alert variant="destructive">
              <AlertTriangleIcon className="h-4 w-4" />
              <AlertTitle>Ruta no registrada</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>
                  No existe una distancia cargada para este par suplidor ↔ cliente.
                  Créela ahora para que el sistema pueda calcular la eficiencia.
                </p>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Distancia en km"
                    value={nuevaDistancia}
                    onChange={(e) => setNuevaDistancia(e.target.value)}
                    className="max-w-[180px]"
                  />
                  <Button
                    type="button"
                    onClick={handleCrearRuta}
                    disabled={guardandoRuta}
                  >
                    {guardandoRuta && (
                      <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Guardar ruta
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="camion_id">Camión (ficha) *</Label>
              <Select
                value={camionId}
                onValueChange={(value) => setValue("camion_id", value ?? "")}
              >
                <SelectTrigger id="camion_id">
                  <SelectValue placeholder="Seleccione camión" />
                </SelectTrigger>
                <SelectContent>
                  {camiones.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.ficha} {c.marca && `- ${c.marca}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.camion_id && (
                <p className="text-sm text-destructive">{errors.camion_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="chofer_id">Chofer *</Label>
              <Select
                value={choferId}
                onValueChange={(value) => setValue("chofer_id", value ?? "")}
              >
                <SelectTrigger id="chofer_id">
                  <SelectValue placeholder="Seleccione chofer" />
                </SelectTrigger>
                <SelectContent>
                  {choferes.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nombre} {c.apellido}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.chofer_id && (
                <p className="text-sm text-destructive">{errors.chofer_id.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="volumen_despachado_m3">Volumen despachado (m³)</Label>
              <Input
                id="volumen_despachado_m3"
                type="number"
                step="0.01"
                min="0"
                {...register("volumen_despachado_m3")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tarifa_chofer">Tarifa chofer (RD$)</Label>
              <Input
                id="tarifa_chofer"
                type="number"
                step="0.01"
                min="0"
                {...register("tarifa_chofer")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tarifa_cliente">Tarifa cliente (RD$)</Label>
              <Input
                id="tarifa_cliente"
                type="number"
                step="0.01"
                min="0"
                {...register("tarifa_cliente")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notas">Notas</Label>
            <Input id="notas" {...register("notas")} />
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/viajes")}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
            Guardar viaje
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
