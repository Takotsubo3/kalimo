export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-stone-600 sm:flex-row sm:justify-between">
        <p>
          <span className="font-semibold text-emerald-900">KALIMO Promotion</span> · Les Jardins
          de Vauban, Bordeaux
        </p>
        <p>
          Mentions légales · Les données collectées servent uniquement à répondre à vos demandes
          (RGPD).
        </p>
      </div>
    </footer>
  );
}
