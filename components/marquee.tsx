const items = [
  'Lavado Premium',
  'Secado Manual',
  'Cera Protectora',
  'Brillo Intenso',
  'Café Espresso',
  'Zona Gaming',
  'Protección Cerámica',
  'WiFi de lujo',
  'Aseo de motor',
  'Lavado exprés',
]

export function Marquee() {
  return (
    <div className="relative border-y border-border bg-secondary/40 py-5 overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-r from-secondary/40 via-transparent to-secondary/40 pointer-events-none z-10" />
      <div className="flex overflow-hidden transition-all duration-500 group-hover:py-6">
        <div className="flex shrink-0 animate-marquee items-center gap-12 pr-12 group-hover:[animation-play-state:paused]">
          {[...items, ...items].map((item, i) => (
            <span
              key={i}
              className="flex items-center gap-12 whitespace-nowrap font-heading text-2xl font-semibold uppercase tracking-wide text-muted-foreground transition-colors duration-500 group-hover:text-primary"
            >
              {item}
              <span className="size-2 rounded-full bg-primary transition-all duration-500 group-hover:scale-150" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
