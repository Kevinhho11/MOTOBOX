'use client'

import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { label: 'Combos', href: '#combos' },
  { label: 'Servicios', href: '#servicios' },
  { label: 'Reserva', href: '#reserva' },
  { label: 'Galería', href: '#galeria' },
  { label: 'Contacto', href: '#contacto' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [selectedServiceLabel, setSelectedServiceLabel] = useState('Lavado Premium')

  useEffect(() => {
    const saved = window.localStorage.getItem('motobox-selected-service')
    if (saved) {
      setSelectedServiceLabel(saved)
    }

    const onServiceChange = (event: Event) => {
      const customEvent = event as CustomEvent<string | undefined>
      if (customEvent.detail) {
        setSelectedServiceLabel(customEvent.detail)
      }
    }

    window.addEventListener('motobox-service-selected', onServiceChange as EventListener)

    let ticking = false
    const onScroll = () => {
      const y = window.scrollY
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(y > 30)
          ticking = false
        })
        ticking = true
      }
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('motobox-service-selected', onServiceChange as EventListener)
    }
  }, [])

  return (
    <header className={cn('sticky inset-x-0 top-0 z-40 transition-all duration-300 ease-out')}>
      <div
        className={cn(
          'transition-all duration-500 ease-out',
          scrolled
            ? 'border-b border-border bg-background/80 backdrop-blur-md shadow-lg shadow-primary/10'
            : 'border-b border-transparent',
        )}
      >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <a href="#" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary font-heading text-lg font-bold text-primary-foreground">
            M
          </span>
          <span className="font-heading text-xl font-bold uppercase tracking-tight text-foreground">
            Moto<span className="text-primary">box</span>
          </span>
        </a>

        <ul className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="relative text-sm font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-primary group"
                onClick={() => setOpen(false)}
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#reserva"
          className="hidden rounded-full bg-primary px-5 py-2 text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-primary/50 md:block"
        >
          Reservar
        </a>

        <button
          onClick={() => setOpen((v) => !v)}
          className="text-foreground md:hidden"
          aria-label="Abrir menú"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      </div>

      {open && (
        <div className="border-t border-border bg-background px-6 py-4 md:hidden">
          <ul className="flex flex-col gap-4">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block text-sm font-medium uppercase tracking-wide text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#reserva"
                onClick={() => setOpen(false)}
                className="block rounded-full bg-primary px-5 py-2 text-center text-sm font-semibold uppercase tracking-wide text-primary-foreground transition-all duration-300 hover:shadow-lg hover:shadow-primary/50"
              >
                Reservar
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  )
}
