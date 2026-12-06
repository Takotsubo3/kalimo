"use client";

import { useState } from "react";
import InquiryForm from "@/components/InquiryForm";
import type { Lot, LotStatus, LotType } from "@/types/real-estate";

type Filter = "Tous" | LotType;

const FILTERS: Filter[] = ["Tous", "T2", "T3", "T4"];

const BADGE_STYLES: Record<LotStatus, string> = {
  disponible: "bg-emerald-50 text-emerald-800 border-emerald-200",
  optionné: "bg-amber-50 text-amber-800 border-amber-200",
  vendu: "bg-stone-100 text-stone-500 border-stone-200",
};

const priceFormat = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const areaFormat = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const formatFloor = (floor: number) => (floor === 0 ? "RDC" : `Étage ${floor}`);

export default function LotsCatalog({ lots }: { lots: Lot[] }) {
  const [filter, setFilter] = useState<Filter>("Tous");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const countFor = (f: Filter) =>
    f === "Tous" ? lots.length : lots.filter((lot) => lot.type === f).length;
  const visibleLots = filter === "Tous" ? lots : lots.filter((lot) => lot.type === filter);
  const selectedLot = lots.find((lot) => lot.id === selectedId) ?? null;

  function handleSelect(lot: Lot) {
    setSelectedId(lot.id);
    document.getElementById("contact")?.scrollIntoView();
  }

  return (
    <>
      <section id="lots" aria-labelledby="lots-title" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
          <h2 id="lots-title" className="font-serif text-3xl">
            Les lots
          </h2>
          <p className="mt-2 text-stone-600">
            Choisissez une typologie, puis demandez le plan du lot qui vous intéresse.
          </p>

          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer par typologie">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`rounded-full border px-4 py-1.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-900 focus-visible:ring-offset-2 ${
                  filter === f
                    ? "border-emerald-900 bg-emerald-900 text-white"
                    : "border-stone-200 bg-white text-stone-700 hover:border-emerald-900"
                }`}
              >
                {f} <span className="opacity-70">({countFor(f)})</span>
              </button>
            ))}
          </div>

          {visibleLots.length === 0 ? (
            <p className="mt-8 rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center text-stone-600">
              Aucun lot ne correspond à ce filtre pour le moment.
            </p>
          ) : (
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleLots.map((lot) => {
                const selected = lot.id === selectedId;
                const sold = lot.status === "vendu";
                return (
                  <li
                    key={lot.id}
                    className={`flex flex-col rounded-lg border bg-white p-5 ${
                      selected ? "border-emerald-900 ring-1 ring-emerald-900" : "border-stone-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{lot.reference}</span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs ${BADGE_STYLES[lot.status]}`}
                      >
                        {lot.status}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-stone-600">
                      {lot.type} · {areaFormat.format(lot.area)} m² · {formatFloor(lot.floor)}
                    </p>
                    <p className={`mt-1 text-xl font-semibold ${sold ? "text-stone-500" : ""}`}>
                      {priceFormat.format(lot.price)}
                    </p>

                    <button
                      type="button"
                      disabled={sold}
                      onClick={() => handleSelect(lot)}
                      className="mt-5 rounded-md border border-emerald-900 px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-stone-200 disabled:text-stone-500 disabled:hover:bg-transparent"
                    >
                      {sold ? "Lot vendu" : selected ? "Lot sélectionné" : "Demander le plan / me renseigner"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-3xl px-6 py-16 lg:py-20">
          <h2 id="contact-title" className="font-serif text-3xl">
            Nous contacter
          </h2>
          <p className="mt-2 text-stone-600">
            Laissez-nous vos coordonnées : un conseiller vous recontacte rapidement.
          </p>
          <div className="mt-8">
            <InquiryForm selectedLot={selectedLot} onClearLot={() => setSelectedId(null)} />
          </div>
        </div>
      </section>
    </>
  );
}
