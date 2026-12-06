interface ProgramHeroProps {
  totalLots: number;
  availableLots: number;
  optionedLots: number;
  soldLots: number;
  inquiryCount: number | null;
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-white/10 px-4 py-3">
      <dd className="text-2xl font-semibold">{value}</dd>
      <dt className="text-xs uppercase tracking-wide text-zinc-300">{label}</dt>
    </div>
  );
}

export default function ProgramHero({
  totalLots,
  availableLots,
  optionedLots,
  soldLots,
  inquiryCount,
}: ProgramHeroProps) {
  return (
    <header className="bg-zinc-900 px-6 py-16 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm uppercase tracking-widest text-zinc-300">KALIMO Promotion</p>
        <h1 className="mt-2 text-4xl font-bold">Les Jardins de Vauban</h1>
        <p className="mt-3 max-w-xl text-zinc-200">
          Une résidence de 48 logements neufs à Bordeaux : du T2 au T4, pensés pour vivre
          au cœur d&apos;un quartier végétal et dynamique.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Stat label="Lots" value={totalLots} />
          <Stat label="Disponibles" value={availableLots} />
          <Stat label="Optionnés" value={optionedLots} />
          <Stat label="Vendus" value={soldLots} />
          <Stat label="Demandes reçues" value={inquiryCount ?? "—"} />
        </dl>
      </div>
    </header>
  );
}
