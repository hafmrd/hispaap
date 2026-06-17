"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { combustibleSchema, type CombustibleFormData } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/client";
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
import { Loader2Icon } from "lucide-react";
import type { Camion } from "@/types/database";
import { todayInput } from "@/lib/utils/format";

interface CombustibleFormProps {
  defaultValues?: Partial<CombustibleFormData>;
  onSubmit: (data: CombustibleFormData) => Promise<void>;
  submitLabel?: string;
}

export function CombustibleForm({
  defaultValues,
  onSubmit,
  submitLabel = "Guardar",
}: CombustibleFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [camiones, setCamiones] = useState<Camion[]>([]);
  const [cargando, setCargando] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CombustibleFormData>({
    resolver: zodResolver(combustibleSchema) as Resolver<CombustibleFormData>,
    defaultValues: {
      fecha: todayInput(),
      camion_id: "",
      galones: undefined,
      ...defaultValues,
    },
  });

  const camionId = watch("camion_id") ?? "";

  useEffect(() => {
    async function cargar() {
      const supabase = createClient();
      const { data } = await supabase
        .from("camiones")
        .select("*")
        .eq("activo", true)
        .order("ficha");
      setCamiones((data as Camion[]) ?? []);
      setCargando(false);
    }
    cargar();
  }, []);

  const submitHandler: SubmitHandler<CombustibleFormData> = (data) => {
    startTransition(async () => {
      try {
        await onSubmit(data);
        toast.success("Suministro guardado correctamente");
        router.push("/combustible");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Error al guardar suministro"
        );
      }
    });
  };

  if (cargando) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          <Loader2Icon className="mx-auto h-6 w-6 animate-spin" />
          Cargando camiones...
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
                <p className="text-sm text-destructive">
                  {errors.camion_id.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="galones">Galones *</Label>
            <Input
              id="galones"
              type="number"
              step="0.01"
              min="0.01"
              {...register("galones")}
            />
            {errors.galones && (
              <p className="text-sm text-destructive">{errors.galones.message}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/combustible")}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
            {submitLabel}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
