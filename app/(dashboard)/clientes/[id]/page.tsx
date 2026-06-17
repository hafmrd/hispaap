import { notFound, redirect } from "next/navigation";
import { getCliente, updateCliente } from "@/app/actions/clientes";
import { getCurrentUserRole } from "@/lib/auth";
import { ClienteForm } from "@/components/forms/cliente-form";
import type { ClienteFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditarClientePage({ params }: Props) {
  const { id } = await params;
  const [cliente, role] = await Promise.all([
    getCliente(id),
    getCurrentUserRole(),
  ]);

  if (role !== "admin") {
    redirect("/clientes");
  }

  if (!cliente) {
    notFound();
  }

  async function handleUpdate(data: ClienteFormData) {
    "use server";
    await updateCliente(id, data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Editar cliente</h1>
      <ClienteForm
        defaultValues={{
          nombre: cliente.nombre,
          rnc: cliente.rnc ?? "",
          contacto: cliente.contacto ?? "",
          telefono: cliente.telefono ?? "",
          direccion: cliente.direccion ?? "",
          notas: cliente.notas ?? "",
          activo: cliente.activo,
        }}
        onSubmit={handleUpdate}
        submitLabel="Guardar cambios"
      />
    </div>
  );
}
