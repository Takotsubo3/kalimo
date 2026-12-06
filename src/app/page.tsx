import { Suspense } from "react";
import { connection } from "next/server";
import LotsCatalog from "@/components/LotsCatalog";
import ProgramHero from "@/components/ProgramHero";
import { countInquiriesInAirtable, fetchLotsFromAirtable } from "@/lib/airtable";
import type { Lot } from "@/types/real-estate";

async function Program() {
  await connection();

  const [lotsResult, countResult] = await Promise.allSettled([
    fetchLotsFromAirtable(),
    countInquiriesInAirtable(),
  ]);

  const lots: Lot[] = lotsResult.status === "fulfilled" ? lotsResult.value : [];
  const inquiryCount = countResult.status === "fulfilled" ? countResult.value : null;
  const countByStatus = (status: Lot["status"]) =>
    lots.filter((lot) => lot.status === status).length;

  return (
    <>
      <ProgramHero
        totalLots={lots.length}
        availableLots={countByStatus("disponible")}
        optionedLots={countByStatus("optionné")}
        soldLots={countByStatus("vendu")}
        inquiryCount={inquiryCount}
      />
      <div className="mx-auto max-w-5xl px-6 py-10">
        <h2 className="mb-4 text-2xl font-semibold">Les lots</h2>
        {lotsResult.status === "rejected" ? (
          <p className="text-red-700">Les lots sont momentanément indisponibles.</p>
        ) : (
          <LotsCatalog lots={lots} />
        )}
      </div>
    </>
  );
}

export default function Home() {
  return (
    <main className="flex-1">
      <Suspense fallback={<p className="p-6 text-zinc-600">Chargement…</p>}>
        <Program />
      </Suspense>
    </main>
  );
}
