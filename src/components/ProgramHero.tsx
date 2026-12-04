export default function ProgramHero() {
  return (
    <header className="relative isolate min-h-[100svh] overflow-hidden text-[var(--kalimo-ink)]">
      {/* Full-bleed visual plane */}
      <div
        aria-hidden
        className="hero-media absolute inset-0 -z-10 bg-[image:var(--hero-image)] bg-cover bg-center"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgba(245,239,230,0.94)_0%,rgba(245,239,230,0.78)_42%,rgba(245,239,230,0.28)_70%,rgba(36,48,42,0.35)_100%)]"
      />

      <div className="mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col justify-end px-6 pb-16 pt-10 sm:px-10 sm:pb-20">
        <div className="max-w-xl">
          <p className="animate-fade-up font-[family-name:var(--font-kalimo-display)] text-4xl tracking-[0.02em] text-[var(--kalimo-ink)] sm:text-5xl">
            KALIMO
          </p>

          <h1 className="animate-fade-up-delay mt-5 font-[family-name:var(--font-kalimo-display)] text-3xl leading-tight text-[var(--kalimo-ink)] sm:text-5xl">
            Les Jardins de Vauban
          </h1>

          <p className="animate-fade-up-delay-2 mt-4 max-w-md text-base leading-relaxed text-[var(--kalimo-muted)] sm:text-lg">
            48 logements neufs à Bordeaux, entre jardins plantés et lumière
            atlantique.
          </p>

          <div className="animate-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#catalogue"
              className="border border-[var(--kalimo-ink)] bg-[var(--kalimo-ink)] px-5 py-2.5 text-sm font-medium text-[var(--kalimo-paper)] transition-colors hover:bg-[var(--kalimo-forest)] hover:border-[var(--kalimo-forest)]"
            >
              Voir les lots
            </a>
            <a
              href="#demande"
              className="border border-[var(--kalimo-ink)] bg-transparent px-5 py-2.5 text-sm font-medium text-[var(--kalimo-ink)] transition-colors hover:bg-[var(--kalimo-ink)] hover:text-[var(--kalimo-paper)]"
            >
              Faire une demande
            </a>
          </div>

          <p className="animate-fade-up-delay-3 mt-6 max-w-md text-sm text-[var(--kalimo-muted)]">
            Consultez le catalogue en ligne, sélectionnez un lot, puis déposez
            votre demande de contact — un conseiller vous rappelle.
          </p>
        </div>
      </div>
    </header>
  );
}
