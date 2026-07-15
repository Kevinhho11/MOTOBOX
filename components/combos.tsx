'use client'

import Image from 'next/image'
import { Check } from 'lucide-react'
import { useReveal } from './use-reveal'
import { cn } from '@/lib/utils'

const combos = [
  {
    name: 'Rider',
    price: '$35',
    img: '/combo-basico.png',
    desc: 'Lavado rápido + café gratis. Perfecto para un pit stop.',
    features: [
      'Lavado exterior completo',
      'Limpieza interior',
      'Café espresso gratis',
      '30 min en zona gaming',
      'Inspección visual',
    ],
    featured: false,
  },
  {
    name: 'Enthusiast',
    price: '$89',
    img: '/combo-medio.png',
    desc: 'Lavado premium completo + café + sesión de gaming ilimitada.',
    features: [
      'Lavado profundo de carrocería',
      'Pulido y encerado ligero',
      'Cera protectora',
      'Café premium + snacks',
      'Gaming ilimitado (2h)',
      'Garantía 30 días',
      'WiFi VIP',
    ],
    featured: true,
  },
  {
    name: 'Leyenda',
    price: '$159',
    img: '/combo-premium.png',
    desc: 'La experiencia completa de lavado premium para tu moto.',
    features: [
      'Lavado profesional total',
      'Protección cerámica',
      'Cera protectora y brillo intenso',
      'Café gourmet + almuerzo',
      'Gaming VIP (4h)',
      'Lounge exclusivo',
      'Recogida y entrega gratis',
      'Garantía 90 días',
    ],
    featured: false,
  },
]

export function Combos() {
  useReveal()
  return (
    <section id="combos" className="relative bg-secondary/30 py-24 overflow-hidden">
      {/* Background decorations */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-1/2 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-float" />
        <div className="absolute -right-40 top-0 h-[400px] w-[400px] rounded-full bg-primary/10 blur-[120px] animate-pulse-glow" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="reveal mb-14 flex flex-col items-center gap-4 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up">
            Elige tu experiencia
          </span>
          <h2 className="max-w-2xl font-heading text-4xl font-bold uppercase tracking-tight text-foreground text-balance sm:text-5xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Lavado + café + gaming = diversión total
          </h2>
          <p className="max-w-lg text-pretty text-muted-foreground animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Escoge tu combo perfecto. Tu moto brilla, tú disfrutas. Todo en un lugar.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {combos.map((combo, i) => (
            <article
              key={combo.name}
              className={cn(
                'reveal group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl cursor-pointer',
                combo.featured
                  ? 'border-primary shadow-[0_0_60px_-12px_var(--primary)] lg:-mt-4 lg:mb-4 hover:shadow-[0_0_80px_-8px_var(--primary)]'
                  : 'border-border hover:border-primary hover:shadow-xl hover:shadow-primary/20',
              )}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={combo.img || '/placeholder.svg'}
                  alt={`Combo ${combo.name} de mantenimiento de moto`}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-125"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent transition-opacity duration-500 group-hover:via-card/40" />
                {combo.featured && (
                  <span className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground animate-bounce-in">
                    Más popular
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-6 p-7">
                <div>
                  <h3 className="font-heading text-2xl font-bold uppercase text-foreground transition-colors duration-500 group-hover:text-primary">
                    {combo.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground transition-colors duration-500 group-hover:text-foreground">
                    {combo.desc}
                  </p>
                </div>

                <div className="flex items-end gap-1">
                  <span className="font-heading text-5xl font-bold text-primary transition-all duration-500 group-hover:scale-110">
                    {combo.price}
                  </span>
                  <span className="mb-2 text-sm text-muted-foreground">
                    / servicio
                  </span>
                </div>

                <ul className="flex flex-1 flex-col gap-3">
                  {combo.features.map((feat, idx) => (
                    <li
                      key={feat}
                      className="flex items-start gap-3 text-sm text-foreground transition-all duration-500 group-hover:translate-x-1 opacity-0 animate-fade-in-left"
                      style={{ animationDelay: `${idx * 50}ms` }}
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-primary transition-transform duration-500 group-hover:scale-125" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <a
                  href="#contacto"
                  className={cn(
                    'mt-2 inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-wide transition-all duration-300',
                    combo.featured
                      ? 'bg-primary text-primary-foreground hover:scale-105 hover:shadow-2xl hover:shadow-primary/50'
                      : 'border border-border text-foreground hover:border-primary hover:text-primary hover:bg-primary/5 hover:scale-105',
                  )}
                >
                  Reservar {combo.name}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
