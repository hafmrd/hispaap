import { redirect } from "next/navigation";
import { createChofer } from "@/app/actions/choferes";
import { getCurrentUserRole } from "@/lib/auth";
import { ChoferForm } from "@/components/forms/chofer-form";
import type { ChoferFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function NuevoChoferPage() {
  const role = await getCurrentUserRole();

  if (role !== "admin") {
    redirect("/choferes");
  }

  async function handleCreate(data: ChoferFormData) {
    "use server";
    await createChofer(data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nuevo chofer</h1>
      <ChoferForm onSubmit={handleCreate} submitLabel="Crear chofer" />
    </div>
  );
}
