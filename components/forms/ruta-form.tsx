"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  useForm,
  useWatch,
  type Resolver,
  type SubmitHandler,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { rutaDistanciaSchema, type RutaDistanciaFormData } from "@/lib/schemas";
import type { Suplidor, Cliente } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2Icon } from "lucide-react";

interface RutaFormProps {
  suplidores: Suplidor[];
  clientes: Cliente[];
  defaultValues?: Partial<RutaDistanciaFormData>;
  onSubmit: (data: RutaDistanciaFormData) => Promise<void>;
  submitLabel?: string;
}

export function RutaForm({
  suplidores,
  clientes,
  defaultValues,
  onSubmit,
  submitLabel = "Guardar",
}: RutaFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<RutaDistanciaFormData>({
    resolver: zodResolver(rutaDistanciaSchema) as Resolver<RutaDistanciaFormData>,
    defaultValues: {
      suplidor_id: "",
      cliente_id: "",
      distancia_km: undefined,
      ...defaultValues,
    },
  });

  const suplidorId = useWatch({ control, name: "suplidor_id" });
  const clienteId = useWatch({ control, name: "cliente_id" });

  const submitHandler: SubmitHandler<RutaDistanciaFormData> = (data) => {
    startTransition(async () => {
      try {
        await onSubmit(data);
        toast.success("Ruta guardada correctamente");
        router.push("/rutas");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Error al guardar ruta"
        );
      }
    });
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(submitHandler)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Suplidor *</Label>
            <Select
              value={suplidorId}
              onValueChange={(value) => {
                if (!value) return;
                setValue("suplidor_id", value, { shouldValidate: true });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccione un suplidor..." />
              </SelectTrigger>
              <SelectContent>
                {suplidores.map((suplidor) => (
                  <SelectItem key={suplidor.id} value={suplidor.id}>
                    {suplidor.nombre}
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
            <Label>Cliente *</Label>
            <Select
              value={clienteId}
              onValueChange={(value) => {
                if (!value) return;
                setValue("cliente_id", value, { shouldValidate: true });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccione un cliente..." />
              </SelectTrigger>
              <SelectContent>
                {clientes.map((cliente) => (
                  <SelectItem key={cliente.id} value={cliente.id}>
                    {cliente.nombre}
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

          <div className="space-y-2">
            <Label htmlFor="distancia_km">Distancia (km) *</Label>
            <Input
              id="distancia_km"
              type="number"
              step="0.01"
              min="0.01"
              {...register("distancia_km", {
                setValueAs: (v: string) => (v === "" ? undefined : Number(v)),
              })}
            />
            {errors.distancia_km && (
              <p className="text-sm text-destructive">
                {errors.distancia_km.message}
              </p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/rutas")}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2Icon className="mr-2 size-4 animate-spin" />}
            {submitLabel}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
