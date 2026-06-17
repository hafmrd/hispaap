import { redirect } from "next/navigation";
import { createCliente } from "@/app/actions/clientes";
import { getCurrentUserRole } from "@/lib/auth";
import { ClienteForm } from "@/components/forms/cliente-form";
import type { ClienteFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function NuevoClientePage() {
  const role = await getCurrentUserRole();

  if (role !== "admin") {
    redirect("/clientes");
  }

  async function handleCreate(data: ClienteFormData) {
    "use server";
    await createCliente(data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nuevo cliente</h1>
      <ClienteForm onSubmit={handleCreate} submitLabel="Crear cliente" />
    </div>
  );
}
