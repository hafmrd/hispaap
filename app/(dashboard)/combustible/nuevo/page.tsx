import { createCombustible } from "@/app/actions/combustible";
import { CombustibleForm } from "@/components/forms/combustible-form";
import type { CombustibleFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default function NuevoCombustiblePage() {
  async function handleCreate(data: CombustibleFormData) {
    "use server";
    await createCombustible(data);
  }

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      <div>
        <h1 className="text-xl font-semibold">Nuevo suministro de combustible</h1>
        <p className="text-sm text-muted-foreground">
          Registre la carga de combustible de un camión.
        </p>
      </div>
      <CombustibleForm onSubmit={handleCreate} />
    </div>
  );
}
