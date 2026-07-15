'use client'

import { useReveal } from './use-reveal'
import { Waves, Sparkles, Wind, Gamepad2, Zap } from 'lucide-react'

const animations = [
  {
    icon: Sparkles,
    title: 'Aparece espuma',
    description: 'Efectos de burbujas y espuma al hacer scroll'
  },
  {
    icon: Waves,
    title: 'Salen burbujas',
    description: 'Animaciones flotantes al bajar por la página'
  },
  {
    icon: Wind,
    title: 'Efecto agua',
    description: 'El fondo simula movimiento de agua suave'
  },
  {
    icon: Sparkles,
    title: 'Tarjetas flotan',
    description: 'Las tarjetas tienen movimiento flotante'
  },
  {
    icon: Zap,
    title: 'Moto deslizante',
    description: 'La moto entra con animación fluida'
  },
  {
    icon: Sparkles,
    title: 'Botones brillan',
    description: 'Efectos de brillo y glow en botones'
  },
]

export function Animations() {
  useReveal()
  
  return (
    <section className="relative overflow-hidden bg-background py-24">
      {/* Background decorations */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-0 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-float" />
        <div className="absolute -bottom-40 right-0 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-pulse-glow" />
      </div>

      {/* Animated bubbles */}
      <div className="pointer-events-none absolute inset-0">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full border border-primary/20 bg-primary/5 animate-float"
            style={{
              width: `${50 + i * 20}px`,
              height: `${50 + i * 20}px`,
              left: `${10 + i * 18}%`,
              top: `${20 + i * 15}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${6 + i}s`,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Title */}
        <div className="reveal mb-14 flex flex-col items-start gap-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up">
            Experiencia visual
          </span>
          <h2 className="max-w-2xl font-heading text-4xl font-bold uppercase tracking-tight text-foreground text-balance sm:text-5xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            🎨 Animaciones bacanas
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            Como desarrollador, aquí ves todo lo que puedo hacer. Cada movimiento, cada efecto, cada detalle está diseñado para sorprenderte.
          </p>
        </div>

        {/* Animations Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {animations.map((anim, i) => {
            const Icon = anim.icon
            return (
              <div
                key={anim.title}
                className="reveal group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all duration-500 hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-1"
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                {/* Animated background gradient */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-primary/10 via-transparent to-transparent" />

                {/* Icon with glow */}
                <div className="relative mb-4 flex size-12 items-center justify-center rounded-lg bg-primary/15 text-primary transition-all duration-500 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/50">
                  <Icon className="size-6 transition-transform duration-500 group-hover:rotate-12" />
                  <div className="absolute inset-0 rounded-lg bg-primary/20 opacity-0 blur-md group-hover:opacity-100 transition-opacity duration-500" />
                </div>

                {/* Content */}
                <div className="relative z-10">
                  <h3 className="font-heading text-lg font-semibold uppercase text-foreground group-hover:text-primary transition-colors duration-500">
                    {anim.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground group-hover:text-foreground transition-colors duration-500">
                    {anim.description}
                  </p>
                </div>

                {/* Bottom accent line */}
                <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-primary to-primary/50 transition-all duration-500 group-hover:w-full" />
              </div>
            )
          })}
        </div>

        {/* CTA */}
        <div className="mt-16 flex flex-col items-center gap-6 text-center">
          <p className="max-w-xl text-base text-muted-foreground">
            Prueba el minijuego mientras carga la página. ¡Esquiva los conos con tu moto!
          </p>
          <a
            href="#minijuego"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-all duration-500 hover:scale-110 hover:shadow-2xl hover:shadow-primary/50"
          >
            <Gamepad2 className="size-4" />
            Jugar ahora
            <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
