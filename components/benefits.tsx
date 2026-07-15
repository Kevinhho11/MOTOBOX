'use client'

import { useReveal } from './use-reveal'
import { CheckCircle, Gamepad2, Coffee, Wifi, Armchair, MapPin } from 'lucide-react'

const benefits = [
  {
    icon: CheckCircle,
    title: 'Lavado Premium',
    description: 'Cuidado profesional para tu moto'
  },
  {
    icon: Gamepad2,
    title: 'Gaming PS5 y Xbox',
    description: 'Juega mientras esperas'
  },
  {
    icon: Coffee,
    title: 'Cafetería',
    description: 'Café de calidad premium'
  },
  {
    icon: Wifi,
    title: 'WiFi Gratis',
    description: 'Conexión de alta velocidad'
  },
  {
    icon: Armchair,
    title: 'Zona de espera cómoda',
    description: 'Relájate con confort'
  },
  {
    icon: MapPin,
    title: 'Fácil acceso',
    description: 'Ubicación estratégica'
  }
]

export function Benefits() {
  useReveal()
  return (
    <section className="relative overflow-hidden bg-background py-16">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -bottom-40 left-0 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-float" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Title */}
        <div className="reveal mb-12 flex flex-col items-start gap-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up">
            Por qué elegirnos
          </span>
          <h2 className="font-heading text-3xl font-bold uppercase tracking-tight text-foreground text-balance sm:text-4xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Beneficios que marcan la diferencia
          </h2>
        </div>

        {/* Benefits Grid */}
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-6">
          {benefits.map((benefit, i) => (
            <div
              key={benefit.title}
              className="reveal group flex flex-col gap-3 bg-card p-6 transition-all duration-500 hover:bg-secondary hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1"
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary transition-all duration-500 group-hover:scale-125 group-hover:bg-primary/30 group-hover:shadow-lg group-hover:shadow-primary/50">
                <benefit.icon className="size-5 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" />
              </div>
              <h3 className="font-heading text-sm font-semibold uppercase text-foreground">
                {benefit.title}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground transition-colors duration-500 group-hover:text-foreground">
                {benefit.description}
              </p>
              <div className="mt-auto h-0.5 w-0 bg-primary transition-all duration-500 group-hover:w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
