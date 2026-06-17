import { notFound } from "next/navigation";
import { getViaje } from "@/app/actions/viajes";
import { ConduceView } from "@/components/conduce-view";

export const dynamic = "force-dynamic";

interface ConducePageProps {
  params: Promise<{ id: string }>;
}

export default async function ConducePage({ params }: ConducePageProps) {
  const { id } = await params;
  const viaje = await getViaje(id);

  if (!viaje) {
    notFound();
  }

  return <ConduceView viaje={viaje} />;
}
