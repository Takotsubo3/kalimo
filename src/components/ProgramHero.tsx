interface ProgramHeroProps {
  totalLots: number;
  availableLots: number;
  optionedLots: number;
  soldLots: number;
}

const HIGHLIGHTS = [
  {
    title: "Architecture",
    text: "Une résidence aux lignes sobres et aux façades soignées.",
    icon: "M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6",
  },
  {
    title: "Espaces verts",
    text: "Jardins et cœur d'îlot végétalisé pour vivre au calme.",
    icon: "M12 21v-8m0 0c0-4 3-7 7-7 0 4-3 7-7 7Zm0 3c0-3-2-5-6-5 0 3 2 5 6 5Z",
  },
  {
    title: "Situation",
    text: "À Bordeaux, dans un quartier végétal et dynamique.",
    icon: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  },
];

function Icon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0 text-emerald-900"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dd className="text-xl font-semibold">{value}</dd>
      <dt className="text-xs text-stone-600">{label}</dt>
    </div>
  );
}

export default function ProgramHero({
  totalLots,
  availableLots,
  optionedLots,
  soldLots,
}: ProgramHeroProps) {
  return (
    <section id="programme" className="scroll-mt-20 border-b border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-900">
            Programme neuf · Bordeaux
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
            Les Jardins de Vauban
          </h1>
          <p className="mt-5 max-w-lg text-lg text-stone-600">
            Une résidence de 48 logements neufs, du T2 au T4, pensés pour vivre au cœur d&apos;un
            quartier végétal et dynamique.
          </p>
          <a
            href="#lots"
            className="mt-8 inline-block rounded-md bg-emerald-900 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-900 focus-visible:ring-offset-2"
          >
            Découvrir les lots
          </a>
        </div>

        <div className="rounded-lg border border-stone-200 bg-stone-50 p-6 sm:p-8">
          <div className="flex items-baseline gap-3 border-b border-stone-200 pb-6">
            <span className="font-serif text-5xl text-emerald-900">{availableLots}</span>
            <span className="text-stone-600">lots disponibles sur {totalLots}</span>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-b border-stone-200 py-6">
            <Count label="Optionnés" value={optionedLots} />
            <Count label="Vendus" value={soldLots} />
          </dl>

          <ul className="space-y-4 pt-6">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex gap-3">
                <Icon path={item.icon} />
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-sm text-stone-600">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
