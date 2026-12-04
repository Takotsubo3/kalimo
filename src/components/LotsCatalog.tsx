"use client";

import { useEffect, useState } from "react";
import type { Lot, LotStatus, LotType } from "@/types/real-estate";

const FILTERS = ["Tous", "T2", "T3", "T4"] as const;
type Filter = (typeof FILTERS)[number];

const STATUS_STYLES: Record<LotStatus, string> = {
  disponible: "bg-emerald-100 text-emerald-800",
  optionné: "bg-amber-100 text-amber-900",
  vendu: "bg-zinc-200 text-zinc-600",
};

const STATUS_LABELS: Record<LotStatus, string> = {
  disponible: "Disponible",
  optionné: "Optionné",
  vendu: "Vendu",
};

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

type LotsCatalogProps = {
  selectedLotId?: string | null;
  onSelectLot?: (lot: Lot | null) => void;
};

export default function LotsCatalog({
  selectedLotId = null,
  onSelectLot,
}: LotsCatalogProps) {
  const [lots, setLots] = useState<Lot[]>([]);
  const [filter, setFilter] = useState<Filter>("Tous");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadLots() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/lots");
        if (!response.ok) {
          throw new Error("fetch failed");
        }
        const data = (await response.json()) as { lots: Lot[] };
        if (!cancelled) {
          setLots(data.lots);
        }
      } catch {
        if (!cancelled) {
          setError("Impossible d’afficher le catalogue pour le moment.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadLots();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleLots =
    filter === "Tous"
      ? lots
      : lots.filter((lot) => lot.type === (filter as LotType));

  function handleSelect(lot: Lot) {
    if (lot.statut === "vendu") {
      return;
    }
    const next = selectedLotId === lot.id ? null : lot;
    onSelectLot?.(next);
  }

  return (
    <section aria-labelledby="lots-catalog-title" className="w-full">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="lots-catalog-title"
            className="text-2xl font-semibold tracking-tight text-zinc-900"
          >
            Catalogue des lots
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Filtrez par typologie et sélectionnez un lot pour votre demande.
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrer par typologie"
        >
          {FILTERS.map((value) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={
                  active
                    ? "border border-zinc-900 bg-zinc-900 px-3 py-1.5 text-sm text-white"
                    : "border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-zinc-500"
                }
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <p className="text-sm text-zinc-500" role="status">
          Chargement des lots…
        </p>
      )}

      {error && (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && visibleLots.length === 0 && (
        <p className="text-sm text-zinc-500">Aucun lot pour ce filtre.</p>
      )}

      {!loading && !error && visibleLots.length > 0 && (
        <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
          {visibleLots.map((lot) => {
            const selected = selectedLotId === lot.id;
            const selectable = lot.statut !== "vendu";

            return (
              <li key={lot.id}>
                <button
                  type="button"
                  disabled={!selectable}
                  onClick={() => handleSelect(lot)}
                  aria-pressed={selected}
                  className={
                    selectable
                      ? `flex w-full flex-col gap-2 px-3 py-4 text-left transition-colors sm:flex-row sm:items-center sm:justify-between ${
                          selected
                            ? "bg-zinc-100"
                            : "bg-white hover:bg-zinc-50"
                        }`
                      : "flex w-full cursor-not-allowed flex-col gap-2 px-3 py-4 text-left opacity-60 sm:flex-row sm:items-center sm:justify-between"
                  }
                >
                  <div className="min-w-0">
                    <p className="font-medium text-zinc-900">
                      Lot {lot.reference}
                      <span className="ml-2 font-normal text-zinc-500">
                        {lot.type} · {lot.surface}&nbsp;m²
                      </span>
                    </p>
                    {selected && (
                      <p className="mt-1 text-xs text-zinc-600">
                        Sélectionné pour la demande
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[lot.statut]}`}
                    >
                      {STATUS_LABELS[lot.statut]}
                    </span>
                    <span className="text-base font-semibold tabular-nums text-zinc-900">
                      {euro.format(lot.prix)}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
