const socialLinks = [
  { label: 'Instagram', href: 'https://instagram.com', handle: '@motobox' },
  { label: 'Facebook', href: 'https://facebook.com', handle: 'MotoBox Lounge' },
  { label: 'WhatsApp', href: 'https://wa.me/573144110953', handle: '+57 314 411 0953' },
]

export function Footer() {
  return (
    <footer className="relative border-t border-border bg-background py-16 overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -bottom-40 left-1/4 h-[320px] w-[320px] rounded-full bg-primary/5 blur-[100px] animate-float" />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-6">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <div className="flex items-center gap-2 transition-all duration-500 hover:scale-105 group">
              <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-primary font-heading text-lg font-bold text-primary-foreground transition-all duration-500 group-hover:shadow-lg group-hover:shadow-primary/50">
                M
              </span>
              <span className="font-heading text-xl font-bold uppercase tracking-tight text-foreground">
                Moto<span className="text-primary">box</span>
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-7 text-muted-foreground">
              Tu espacio para dejar tu moto impecable, disfrutar de un ambiente cómodo y reservar tu cita con total facilidad.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-foreground">Navegación</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {[
                { href: '#combos', label: 'Combos' },
                { href: '#servicios', label: 'Servicios' },
                { href: '#reserva', label: 'Reserva' },
                { href: '#contacto', label: 'Contacto' },
              ].map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors duration-300 hover:text-primary">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-foreground">Síguenos</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col transition-colors duration-300 hover:text-primary"
                  >
                    <span className="font-medium text-foreground">{link.label}</span>
                    <span className="text-xs text-muted-foreground">{link.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} MotoBox. Todos los derechos reservados.</p>
          <p>Diseñado para que tu experiencia sea rápida, cómoda y premium.</p>
        </div>
      </div>
    </footer>
  )
}
