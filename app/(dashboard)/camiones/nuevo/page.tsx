import { redirect } from "next/navigation";
import { createCamion } from "@/app/actions/camiones";
import { getCurrentUserRole } from "@/lib/auth";
import { CamionForm } from "@/components/forms/camion-form";
import type { CamionFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default async function NuevoCamionPage() {
  const role = await getCurrentUserRole();

  if (role !== "admin") {
    redirect("/camiones");
  }

  async function handleCreate(data: CamionFormData) {
    "use server";
    await createCamion(data);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Nuevo camión</h1>
      <CamionForm onSubmit={handleCreate} submitLabel="Crear camión" />
    </div>
  );
}
