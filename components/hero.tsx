import Image from 'next/image'
import { ArrowRight, Zap } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-background pt-6">
      {/* Glow accents with animation */}
      <div className="pointer-events-none absolute -right-40 top-1/4 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px] animate-pulse-glow" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[400px] w-[400px] rounded-full bg-primary/10 blur-[120px] animate-float" />

      {/* Giant background word */}
      <span className="pointer-events-none absolute -bottom-6 left-0 right-0 select-none text-center font-heading text-[22vw] font-bold uppercase leading-none text-stroke opacity-30 md:-bottom-10">
        Motobox
      </span>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-6 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <Zap className="size-3.5" />
            Lavado · Café · Gaming
          </span>

          <h1 className="font-heading text-6xl font-bold uppercase leading-[0.95] tracking-tight text-foreground text-balance sm:text-7xl lg:text-8xl animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Tu moto se cuida,
            <br />
            <span className="text-primary">tú disfrutas</span>
            <br />
            con nosotros.
          </h1>

          <p className="max-w-md text-pretty text-base leading-relaxed text-muted-foreground animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            Lavado premium de motos, secado manual y un espacio cómodo para esperar.
            Mientras tu moto reluce, tú juegas en nuestro espacio gaming con
            PlayStation y Xbox. El lugar perfecto para riders que disfrutan.
          </p>

          <div className="flex flex-wrap items-center gap-4 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <a
              href="#combos"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-primary/50"
            >
              Ver combos
              <ArrowRight className="size-4 transition-all duration-300 group-hover:translate-x-2 group-hover:scale-125" />
            </a>
            <a
              href="#servicios"
              className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 text-sm font-semibold uppercase tracking-wide text-foreground transition-all duration-300 hover:border-primary hover:text-primary hover:bg-primary/5 hover:scale-105"
            >
              Servicios
            </a>
          </div>

          <div className="mt-4 flex gap-8">
            {[
              { value: '+2.5K', label: 'Motos felices' },
              { value: '4.9★', label: 'Valoración' },
              { value: '∞', label: 'Diversión' },
            ].map((stat, i) => (
              <div key={stat.label} className="animate-fade-in-up" style={{ animationDelay: `${0.5 + i * 0.1}s` }}>
                <p className="font-heading text-3xl font-bold text-foreground">
                  {stat.value}
                </p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative animate-fade-in-right" style={{ animationDelay: '0.3s' }}>
          <div className="glow-orange relative aspect-square overflow-hidden rounded-2xl border border-border transition-all duration-500 hover:scale-105 hover:shadow-2xl">
            <Image
              src="/hero-moto.png"
              alt="Moto deportiva premium negra y naranja iluminada con luz neón"
              fill
              priority
              className="object-cover transition-all duration-700 hover:scale-110"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
