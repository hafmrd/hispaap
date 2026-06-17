"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TrashIcon } from "lucide-react";

interface DeleteButtonProps {
  id: string;
  label?: string;
  deleteAction: (id: string) => Promise<void>;
}

export function DeleteButton({
  id,
  label = "Eliminar",
  deleteAction,
}: DeleteButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm("¿Está seguro de que desea eliminar este registro?")) {
      return;
    }

    startTransition(async () => {
      try {
        await deleteAction(id);
        toast.success("Registro eliminado correctamente");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Error al eliminar"
        );
      }
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDelete}
      disabled={isPending}
      className="text-destructive hover:text-destructive"
    >
      <TrashIcon className="size-4" />
      <span className="sr-only">{label}</span>
    </Button>
  );
}
