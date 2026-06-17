import { redirect } from "next/navigation";
import { createSuplidor } from "@/app/actions/suplidores";
import { getCurrentUserRole } from "@/lib/auth";
import { SuplidorForm } from "@/components/forms/suplidor-form";
import type { SuplidorFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function NuevoSuplidorPage() {
  const role = await getCurrentUserRole();

  if (role !== "admin") {
    redirect("/suplidores");
  }

  async function handleCreate(data: SuplidorFormData) {
    "use server";
    await createSuplidor(data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nuevo suplidor</h1>
      <SuplidorForm onSubmit={handleCreate} submitLabel="Crear suplidor" />
    </div>
  );
}
