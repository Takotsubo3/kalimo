const NAV_LINKS = [
  { href: "#programme", label: "Le Programme" },
  { href: "#lots", label: "Les Lots" },
  { href: "#contact", label: "Nous Contacter" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-stone-200 bg-stone-50/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#programme" className="leading-tight">
          <span className="block text-sm font-semibold uppercase tracking-widest text-emerald-900">
            KALIMO Promotion
          </span>
          <span className="hidden text-xs text-stone-600 sm:block">
            Les Jardins de Vauban · Bordeaux
          </span>
        </a>

        <nav aria-label="Navigation principale">
          <ul className="flex gap-4 text-sm text-stone-600 sm:gap-6">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="hover:text-emerald-900">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
