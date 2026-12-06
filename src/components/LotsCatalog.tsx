"use client";

import { useState } from "react";
import InquiryForm from "@/components/InquiryForm";
import type { Lot, LotStatus, LotType } from "@/types/real-estate";

type Filter = "Tous" | LotType;

const FILTERS: Filter[] = ["Tous", "T2", "T3", "T4"];

const BADGE_STYLES: Record<LotStatus, string> = {
  disponible: "bg-green-100 text-green-800",
  optionné: "bg-amber-100 text-amber-800",
  vendu: "bg-zinc-200 text-zinc-600",
};

const priceFormat = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export default function LotsCatalog({ lots }: { lots: Lot[] }) {
  const [filter, setFilter] = useState<Filter>("Tous");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visibleLots =
    filter === "Tous" ? lots : lots.filter((lot) => lot.type === filter);
  const selectedLot = lots.find((lot) => lot.id === selectedId) ?? null;

  function handleSelect(lot: Lot) {
    setSelectedId(selectedId === lot.id ? null : lot.id);
  }

  return (
    <section aria-label="Catalogue des lots">
      <div className="mb-4 flex gap-2" role="group" aria-label="Filtrer par typologie">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded-full border px-4 py-1 text-sm ${
              filter === f
                ? "border-zinc-900 bg-zinc-900 text-white"
                : "border-zinc-300 bg-white text-zinc-700"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {visibleLots.length === 0 ? (
        <p className="text-sm text-zinc-600">Aucun lot pour ce filtre.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleLots.map((lot) => {
            const selected = lot.id === selectedId;
            const sold = lot.status === "vendu";
            return (
              <li key={lot.id}>
                <button
                  type="button"
                  disabled={sold}
                  onClick={() => handleSelect(lot)}
                  aria-pressed={selected}
                  className={`w-full rounded-lg border p-4 text-left ${
                    selected ? "border-zinc-900 ring-2 ring-zinc-900" : "border-zinc-200"
                  } ${sold ? "opacity-60" : "hover:border-zinc-400"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{lot.reference}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${BADGE_STYLES[lot.status]}`}
                    >
                      {lot.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-zinc-600">
                    {lot.type} · {lot.area} m² · étage {lot.floor}
                  </p>
                  <p className="mt-1 font-medium">{priceFormat.format(lot.price)}</p>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-10">
        <h2 className="mb-3 text-xl font-semibold">Demander des informations</h2>
        <InquiryForm selectedLot={selectedLot} />
      </div>
    </section>
  );
}
