"use client";

import { useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  useForm,
  useWatch,
  type Resolver,
  type SubmitHandler,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { camionSchema, type CamionFormData } from "@/lib/schemas";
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

interface CamionFormProps {
  defaultValues?: Partial<CamionFormData>;
  onSubmit: (data: CamionFormData) => Promise<void>;
  submitLabel?: string;
}

export function CamionForm({
  defaultValues,
  onSubmit,
  submitLabel = "Guardar",
}: CamionFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<CamionFormData>({
    resolver: zodResolver(camionSchema) as Resolver<CamionFormData>,
    defaultValues: {
      ficha: "",
      marca: "",
      modelo: "",
      chasis: "",
      placa: "",
      tipo_propiedad: "propio",
      cama_largo: undefined,
      cama_ancho: undefined,
      cama_profundidad: undefined,
      activo: true,
      ...defaultValues,
    },
  });

  const tipoPropiedad = useWatch({ control, name: "tipo_propiedad" });
  const largo = useWatch({ control, name: "cama_largo" });
  const ancho = useWatch({ control, name: "cama_ancho" });
  const profundidad = useWatch({ control, name: "cama_profundidad" });

  const volumen = useMemo(() => {
    if (!largo || !ancho || !profundidad) return 0;
    return largo * ancho * profundidad;
  }, [largo, ancho, profundidad]);

  const submitHandler: SubmitHandler<CamionFormData> = (data) => {
    startTransition(async () => {
      try {
        await onSubmit(data);
        toast.success("Camión guardado correctamente");
        router.push("/camiones");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Error al guardar camión"
        );
      }
    });
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(submitHandler)}>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="ficha">Ficha *</Label>
              <Input id="ficha" {...register("ficha")} />
              {errors.ficha && (
                <p className="text-sm text-destructive">{errors.ficha.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="placa">Placa</Label>
              <Input id="placa" {...register("placa")} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="marca">Marca</Label>
              <Input id="marca" {...register("marca")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="modelo">Modelo</Label>
              <Input id="modelo" {...register("modelo")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="chasis">Chasis</Label>
            <Input id="chasis" {...register("chasis")} />
          </div>

          <div className="space-y-2">
            <Label>Tipo de propiedad</Label>
            <Select
              value={tipoPropiedad}
              onValueChange={(value) =>
                setValue("tipo_propiedad", value as "propio" | "tercero", {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="propio">Propio</SelectItem>
                <SelectItem value="tercero">Tercero</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="cama_largo">Largo (m)</Label>
              <Input
                id="cama_largo"
                type="number"
                step="0.01"
                min="0"
                {...register("cama_largo", {
                  setValueAs: (v: string) =>
                    v === "" ? undefined : Number(v),
                })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cama_ancho">Ancho (m)</Label>
              <Input
                id="cama_ancho"
                type="number"
                step="0.01"
                min="0"
                {...register("cama_ancho", {
                  setValueAs: (v: string) =>
                    v === "" ? undefined : Number(v),
                })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cama_profundidad">Profundidad (m)</Label>
              <Input
                id="cama_profundidad"
                type="number"
                step="0.01"
                min="0"
                {...register("cama_profundidad", {
                  setValueAs: (v: string) =>
                    v === "" ? undefined : Number(v),
                })}
              />
            </div>
          </div>

          <div className="rounded-lg bg-muted p-3 text-sm">
            <span className="font-medium">Volumen calculado: </span>
            <span>{volumen.toFixed(2)} m³</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="activo"
              type="checkbox"
              {...register("activo")}
              className="size-4 rounded border-input"
            />
            <Label htmlFor="activo" className="font-normal">
              Activo
            </Label>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/camiones")}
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
