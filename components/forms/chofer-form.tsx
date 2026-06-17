"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { choferSchema, type ChoferFormData } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Loader2Icon } from "lucide-react";

interface ChoferFormProps {
  defaultValues?: Partial<ChoferFormData>;
  onSubmit: (data: ChoferFormData) => Promise<void>;
  submitLabel?: string;
}

export function ChoferForm({
  defaultValues,
  onSubmit,
  submitLabel = "Guardar",
}: ChoferFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ChoferFormData>({
    resolver: zodResolver(choferSchema) as Resolver<ChoferFormData>,
    defaultValues: {
      nombre: "",
      apellido: "",
      cedula: "",
      licencia_numero: "",
      licencia_categoria: "",
      licencia_vencimiento: "",
      activo: true,
      ...defaultValues,
    },
  });

  const submitHandler: SubmitHandler<ChoferFormData> = (data) => {
    startTransition(async () => {
      try {
        await onSubmit(data);
        toast.success("Chofer guardado correctamente");
        router.push("/choferes");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Error al guardar chofer"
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
              <Label htmlFor="nombre">Nombre *</Label>
              <Input id="nombre" {...register("nombre")} />
              {errors.nombre && (
                <p className="text-sm text-destructive">{errors.nombre.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="apellido">Apellido</Label>
              <Input id="apellido" {...register("apellido")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cedula">Cédula</Label>
            <Input id="cedula" {...register("cedula")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="licencia_numero">Número de licencia</Label>
              <Input id="licencia_numero" {...register("licencia_numero")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="licencia_categoria">Categoría</Label>
              <Input id="licencia_categoria" {...register("licencia_categoria")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="licencia_vencimiento">Vencimiento de licencia</Label>
            <Input
              id="licencia_vencimiento"
              type="date"
              {...register("licencia_vencimiento")}
            />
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
            onClick={() => router.push("/choferes")}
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
