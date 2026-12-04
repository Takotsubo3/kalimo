"use client";

import { useState } from "react";
import InquiryForm from "@/components/InquiryForm";
import LotsCatalog from "@/components/LotsCatalog";
import ProgramHero from "@/components/ProgramHero";
import type { Lot } from "@/types/real-estate";

export default function Home() {
  const [selectedLot, setSelectedLot] = useState<Lot | null>(null);

  const selectedLotLabel = selectedLot
    ? `Lot ${selectedLot.reference} · ${selectedLot.type} · ${selectedLot.surface} m²`
    : null;

  return (
    <>
      <ProgramHero />

      <main className="bg-[var(--kalimo-paper)] text-[var(--kalimo-ink)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 py-16 sm:px-10 sm:py-20">
          <div id="catalogue">
            <LotsCatalog
              selectedLotId={selectedLot?.id ?? null}
              onSelectLot={setSelectedLot}
            />
          </div>

          <div id="demande">
            <InquiryForm
              selectedLotId={selectedLot?.id ?? null}
              selectedLotLabel={selectedLotLabel}
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-[var(--kalimo-line)] bg-[var(--kalimo-paper)] px-6 py-8 text-sm text-[var(--kalimo-muted)] sm:px-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p>KALIMO Promotion — Les Jardins de Vauban, Bordeaux</p>
          <p>Programme privé · 48 logements</p>
        </div>
      </footer>
    </>
  );
}
