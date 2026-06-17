import { createViaje } from "@/app/actions/viajes";
import { ViajeForm } from "@/components/forms/viaje-form";
import type { ViajeFormData } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export default function NuevoViajePage() {
  async function handleCreate(data: ViajeFormData) {
    "use server";
    await createViaje(data);
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-semibold">Nuevo viaje</h1>
        <p className="text-sm text-muted-foreground">
          Complete los datos para emitir un nuevo conduce numerado.
        </p>
      </div>
      <ViajeForm onSubmit={handleCreate} />
    </div>
  );
}
