'use client'

import { useReveal } from './use-reveal'
import { Phone, MapPin, Clock, ArrowRight } from 'lucide-react'

export function Contact() {
  useReveal()
  return (
    <section id="contacto" className="relative overflow-hidden bg-secondary/30 py-24">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px] animate-pulse-glow" />

      <div className="relative mx-auto max-w-5xl px-6">
        <div className="reveal flex flex-col items-center gap-6 rounded-3xl border border-border bg-card p-10 text-center sm:p-16 transition-all duration-500 hover:border-primary hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up">
            Resérvate un momento
          </span>
          <h2 className="max-w-2xl font-heading text-4xl font-bold uppercase tracking-tight text-foreground text-balance sm:text-6xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Trae tu moto, disfruta mientras se lava
          </h2>
          <p className="max-w-md text-pretty text-muted-foreground animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Mientras tu moto se lava y reluce, tú desconectas. Café premium, gaming y comodidad sin estrés.
          </p>

          <a
            href="tel:+10000000000"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-primary/50 animate-fade-in-up"
            style={{ animationDelay: '0.3s' }}
          >
            Agendar lavado
            <ArrowRight className="size-4 transition-all duration-300 group-hover:translate-x-2 group-hover:scale-125" />
          </a>

          <div className="mt-6 grid w-full gap-6 border-t border-border pt-8 sm:grid-cols-2">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col items-center gap-2 transition-all duration-500 hover:scale-110 hover:text-primary group cursor-pointer">
                <Phone className="size-5 text-primary transition-all duration-500 group-hover:scale-125 group-hover:drop-shadow-lg" />
                <p className="text-xs uppercase tracking-wide text-muted-foreground transition-colors duration-500 group-hover:text-primary">
                  Teléfono
                </p>
                <p className="text-sm font-medium text-foreground">
                  +57 312 376 5273
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 transition-all duration-500 hover:scale-110 hover:text-primary group cursor-pointer">
                <Clock className="size-5 text-primary transition-all duration-500 group-hover:scale-125 group-hover:drop-shadow-lg" />
                <p className="text-xs uppercase tracking-wide text-muted-foreground transition-colors duration-500 group-hover:text-primary">
                  Horario
                </p>
                <p className="text-sm font-medium text-foreground">
                  Lun–Dom 8:00 AM–8:00 PM
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <MapPin className="size-5 text-primary transition-all duration-500 hover:scale-125 hover:drop-shadow-lg" />
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Ubicación
              </p>
              <div className="w-full overflow-hidden rounded-lg border border-border shadow-lg">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3976.335577645853!2d-74.2210045250206!3d4.71164509526339!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zNMKwNDInNDEuOSJOIDc0wrAxMycwNi40Ilc!5e0!3m2!1ses!2sco!4v1783643771886!5m2!1ses!2sco"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
