'use client'

import Image from 'next/image'
import { useReveal } from './use-reveal'

const images = [
  { src: '/gallery-1.png', alt: 'Estación de lavado premium con tecnología moderna' },
  { src: '/combo-premium.png', alt: 'Cafetería VIP con máquina de espresso profesional' },
  { src: '/gallery-2.png', alt: 'Zona gaming con PlayStation 5 y Xbox Series X' },
  { src: '/combo-medio.png', alt: 'Experiencia completa: moto, café y entretenimiento' },
]

export function Gallery() {
  useReveal()
  return (
    <section id="galeria" className="relative bg-background py-24 overflow-hidden">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute right-1/2 top-1/3 h-[600px] w-[600px] rounded-full bg-primary/5 blur-[120px] animate-float" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="reveal mb-14 flex flex-col items-start gap-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up">
            Nuestro espacio
          </span>
          <h2 className="max-w-2xl font-heading text-4xl font-bold uppercase tracking-tight text-foreground text-balance sm:text-5xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Donde tu moto y tú son prioritarios
          </h2>
        </div>

        <div className="grid auto-rows-[200px] grid-cols-2 gap-4 sm:grid-cols-4 sm:auto-rows-[240px]">
          {images.map((img, i) => (
            <div
              key={i}
              className={`reveal group relative overflow-hidden rounded-xl border border-border transition-all duration-500 hover:border-primary hover:shadow-2xl hover:shadow-primary/30 cursor-pointer ${i === 0 ? 'sm:col-span-2 sm:row-span-2' : ''} ${i === 3 ? 'sm:col-span-2' : ''}`}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <Image
                src={img.src || '/placeholder.svg'}
                alt={img.alt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-125"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent opacity-0 transition-all duration-500 group-hover:opacity-100" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-500 group-hover:opacity-100">
                <div className="h-12 w-12 rounded-full border-2 border-white/50 border-t-white transition-transform duration-700 group-hover:rotate-180" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
