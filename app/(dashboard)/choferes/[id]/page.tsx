import { notFound, redirect } from "next/navigation";
import { getChofer, updateChofer } from "@/app/actions/choferes";
import { getCurrentUserRole } from "@/lib/auth";
import { inputDate } from "@/lib/utils/format";
import { ChoferForm } from "@/components/forms/chofer-form";
import type { ChoferFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditarChoferPage({ params }: Props) {
  const { id } = await params;
  const [chofer, role] = await Promise.all([
    getChofer(id),
    getCurrentUserRole(),
  ]);

  if (role !== "admin") {
    redirect("/choferes");
  }

  if (!chofer) {
    notFound();
  }

  async function handleUpdate(data: ChoferFormData) {
    "use server";
    await updateChofer(id, data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Editar chofer</h1>
      <ChoferForm
        defaultValues={{
          nombre: chofer.nombre,
          apellido: chofer.apellido ?? "",
          cedula: chofer.cedula ?? "",
          licencia_numero: chofer.licencia_numero ?? "",
          licencia_categoria: chofer.licencia_categoria ?? "",
          licencia_vencimiento: inputDate(chofer.licencia_vencimiento),
          activo: chofer.activo,
        }}
        onSubmit={handleUpdate}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
