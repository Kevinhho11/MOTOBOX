'use client'

import Image from 'next/image'
import { useReveal } from './use-reveal'
import { ArrowRight, Droplets, Zap } from 'lucide-react'

const services = [
  {
    title: 'Lavado Básico',
    price: 'desde $25.000',
    image: '/moto_espuma_neon.png',
    features: ['Lavado profesional', 'Secado básico', 'Protección estándar'],
  },
  {
    title: 'Lavado Premium',
    price: 'desde $45.000',
    image: '/combo-premium.png',
    features: ['Espuma activa', 'Brillo intenso', 'Limpieza profunda'],
    badge: 'Recomendado',
  },
  {
    title: 'Desengrase',
    price: 'desde $30.000',
    image: '/combo-medio.png',
    features: ['Motor', 'Cadena', 'Rines'],
  },
  {
    title: 'Lavado Express',
    price: 'desde $20.000',
    image: '/combo-basico.png',
    features: ['Rápido', 'Efectivo', 'Menos de 45 minutos'],
  },
]

export function Services() {
  useReveal()

  const handleSelectService = (title: string) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('motobox-selected-service', title)
      window.dispatchEvent(new CustomEvent('motobox-service-selected', { detail: title }))
      document.getElementById('reserva')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section id="servicios" className="relative overflow-hidden bg-background py-24">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-float" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="reveal mb-14 flex flex-col items-start gap-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up">
            Nuestros servicios
          </span>
          <h2 className="max-w-2xl font-heading text-4xl font-bold uppercase tracking-tight text-foreground text-balance sm:text-5xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Servicios de lavado premium
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            Elige el servicio que mejor se adapte a las necesidades de tu moto. Todos incluyen atención al detalle y cuidado profesional.
          </p>
          <a
            href="#reserva"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-primary-foreground transition hover:bg-primary/90"
          >
            Reservar cita ahora
            <ArrowRight className="size-4" />
          </a>
        </div>

        {/* Services Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, i) => (
            <div
              key={service.title}
              className="reveal group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-500 hover:shadow-xl hover:shadow-primary/20 hover:-translate-y-2"
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              {/* Badge */}
              {service.badge && (
                <div className="absolute top-4 right-4 z-10 bg-primary px-3 py-1 rounded-full text-xs font-semibold uppercase text-primary-foreground">
                  {service.badge}
                </div>
              )}

              {/* Image */}
              <div className="relative h-48 overflow-hidden bg-secondary">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Content */}
              <div className="flex flex-col gap-4 p-6 flex-1">
                <div>
                  <h3 className="font-heading text-xl font-bold uppercase text-foreground group-hover:text-primary transition-colors duration-500">
                    {service.title}
                  </h3>
                  <p className="text-primary font-semibold text-lg mt-2">
                    {service.price}
                  </p>
                </div>

                {/* Features */}
                <ul className="flex flex-col gap-2 text-sm text-muted-foreground flex-1">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 transition-colors duration-500 group-hover:text-foreground">
                      <span className="size-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* Button */}
                <button
                  type="button"
                  onClick={() => handleSelectService(service.title)}
                  className="mt-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary/10 px-4 py-2.5 text-sm font-semibold uppercase tracking-wide text-primary transition-all duration-500 group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  Seleccionar
                  <ArrowRight className="size-3" />
                </button>
              </div>

              {/* Bottom accent */}
              <div className="h-1 w-0 bg-primary transition-all duration-500 group-hover:w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
