"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { suplidorSchema, type SuplidorFormData } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Loader2Icon } from "lucide-react";

interface SuplidorFormProps {
  defaultValues?: Partial<SuplidorFormData>;
  onSubmit: (data: SuplidorFormData) => Promise<void>;
  submitLabel?: string;
}

export function SuplidorForm({
  defaultValues,
  onSubmit,
  submitLabel = "Guardar",
}: SuplidorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SuplidorFormData>({
    resolver: zodResolver(suplidorSchema) as Resolver<SuplidorFormData>,
    defaultValues: {
      nombre: "",
      rnc: "",
      contacto: "",
      telefono: "",
      direccion: "",
      notas: "",
      activo: true,
      ...defaultValues,
    },
  });

  const submitHandler: SubmitHandler<SuplidorFormData> = (data) => {
    startTransition(async () => {
      try {
        await onSubmit(data);
        toast.success("Suplidor guardado correctamente");
        router.push("/suplidores");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Error al guardar suplidor"
        );
      }
    });
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(submitHandler)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre *</Label>
            <Input id="nombre" {...register("nombre")} />
            {errors.nombre && (
              <p className="text-sm text-destructive">{errors.nombre.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="rnc">RNC</Label>
              <Input id="rnc" {...register("rnc")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input id="telefono" {...register("telefono")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contacto">Contacto</Label>
            <Input id="contacto" {...register("contacto")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="direccion">Dirección</Label>
            <Input id="direccion" {...register("direccion")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notas">Notas</Label>
            <Input id="notas" {...register("notas")} />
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
            onClick={() => router.push("/suplidores")}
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
