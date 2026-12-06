import { Suspense } from "react";
import { connection } from "next/server";
import LotsCatalog from "@/components/LotsCatalog";
import ProgramHero from "@/components/ProgramHero";
import { fetchLotsFromAirtable } from "@/lib/airtable";
import type { Lot } from "@/types/real-estate";

async function Program() {
  await connection();

  let lots: Lot[] = [];
  let failed = false;
  try {
    lots = await fetchLotsFromAirtable();
  } catch {
    failed = true;
  }

  const countByStatus = (status: Lot["status"]) =>
    lots.filter((lot) => lot.status === status).length;

  return (
    <>
      <ProgramHero
        totalLots={lots.length}
        availableLots={countByStatus("disponible")}
        optionedLots={countByStatus("optionné")}
        soldLots={countByStatus("vendu")}
      />
      {failed ? (
        <p className="mx-auto max-w-6xl px-6 py-16 text-red-700">
          Les lots sont momentanément indisponibles.
        </p>
      ) : (
        <LotsCatalog lots={lots} />
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="flex-1">
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <Program />
      </Suspense>
    </main>
  );
}
