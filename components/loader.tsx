'use client'

import { useEffect, useState } from 'react'

export function Loader() {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    // Simular carga de página
    const timer = setTimeout(() => {
      setIsVisible(false)
    }, 2500)

    return () => clearTimeout(timer)
  }, [])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-background">
      {/* Decorative blur orbs */}
      <div className="pointer-events-none absolute -right-40 top-1/4 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px] animate-float" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[400px] w-[400px] rounded-full bg-primary/10 blur-[120px]" />

      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Main animated logo circle */}
        <div className="relative h-32 w-32">
          {/* Outer rotating ring */}
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary border-r-primary animate-spin" />

          {/* Middle pulsing ring */}
          <div className="absolute inset-4 rounded-full border-2 border-primary/30 animate-pulse-glow" />

          {/* Inner logo */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-primary/20 backdrop-blur-sm">
              <span className="font-heading text-4xl font-bold text-primary animate-bounce-in">
                M
              </span>
            </div>
          </div>

          {/* Orbiting dots */}
          <div className="absolute inset-0 animate-rotate-slow">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-primary/60" />
          </div>
          <div className="absolute inset-0 animate-rotate-slow" style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-primary/40" />
          </div>
        </div>

        {/* Loading text with animation */}
        <div className="flex flex-col items-center gap-3">
          <h2 className="font-heading text-2xl font-bold uppercase tracking-wider text-foreground animate-fade-in-up">
            MOTO<span className="text-primary">BOX</span>
          </h2>
          
          {/* Animated dots */}
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0s' }} />
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.2s' }} />
            <div className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }} />
          </div>

          <p className="text-sm uppercase tracking-widest text-muted-foreground mt-2 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Preparando tu experiencia...
          </p>
        </div>

        {/* Bottom progress bar */}
        <div className="w-48 h-1 bg-border rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary/0 via-primary to-primary/0 animate-shimmer" style={{ backgroundSize: '1000px 100%' }} />
        </div>

        {/* Floating particles effect */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="absolute h-1 w-1 rounded-full bg-primary/40 animate-float"
              style={{
                left: `${20 + i * 15}%`,
                bottom: `${30 + i * 10}%`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
