'use client'

import { useState, useEffect, useRef } from 'react'

interface Cone {
  id: number
  x: number
  y: number
}

export function LoadingScreen() {
  const [isVisible, setIsVisible] = useState(true)
  const [motoY, setMotoY] = useState(150)
  const [cones, setCones] = useState<Cone[]>([])
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [pageLoaded, setPageLoaded] = useState(false)
  const coneIdRef = useRef(0)
  const gameLoopRef = useRef<NodeJS.Timeout>()
  const coneGeneratorRef = useRef<NodeJS.Timeout>()

  const MOTO_WIDTH = 40
  const MOTO_HEIGHT = 40
  const CONE_WIDTH = 30
  const CONE_HEIGHT = 30
  const GAME_HEIGHT = 400
  const GAME_WIDTH = 600

  // Detectar cuando la página terminó de cargar
  useEffect(() => {
    const handleLoad = () => {
      setPageLoaded(true)
      // Mantener visible el loading por al menos 2 segundos
      setTimeout(() => {
        setIsVisible(false)
      }, 2000)
    }

    if (document.readyState === 'complete') {
      handleLoad()
    } else {
      window.addEventListener('load', handleLoad)
      return () => window.removeEventListener('load', handleLoad)
    }
  }, [])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameOver) return

      const step = 15
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        setMotoY((prev) => Math.max(0, prev - step))
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        setMotoY((prev) => Math.min(GAME_HEIGHT - MOTO_HEIGHT, prev + step))
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [gameOver])

  // Generate cones
  useEffect(() => {
    if (gameOver) return

    coneGeneratorRef.current = setInterval(() => {
      const randomY = Math.random() * (GAME_HEIGHT - CONE_HEIGHT)
      setCones((prev) => [
        ...prev,
        {
          id: coneIdRef.current++,
          x: GAME_WIDTH,
          y: randomY,
        },
      ])
    }, 800)

    return () => clearInterval(coneGeneratorRef.current)
  }, [gameOver])

  // Game loop
  useEffect(() => {
    if (gameOver) return

    gameLoopRef.current = setInterval(() => {
      setCones((prevCones) => {
        let newCones = prevCones
          .map((cone) => ({
            ...cone,
            x: cone.x - 8,
          }))
          .filter((cone) => cone.x > -CONE_WIDTH)

        // Check collisions
        newCones.forEach((cone) => {
          const motoRight = MOTO_WIDTH
          const motoLeft = 0
          const motoTop = motoY
          const motoBottom = motoY + MOTO_HEIGHT

          const coneRight = cone.x + CONE_WIDTH
          const coneLeft = cone.x
          const coneTop = cone.y
          const coneBottom = cone.y + CONE_HEIGHT

          if (
            motoRight > coneLeft &&
            motoLeft < coneRight &&
            motoBottom > coneTop &&
            motoTop < coneBottom
          ) {
            setGameOver(true)
            clearInterval(gameLoopRef.current)
            clearInterval(coneGeneratorRef.current)
          }
        })

        // Count score
        newCones.forEach((cone) => {
          if (cone.x === 0) {
            setScore((prev) => prev + 1)
          }
        })

        return newCones
      })
    }, 30)

    return () => clearInterval(gameLoopRef.current)
  }, [gameOver, motoY])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute -bottom-40 right-1/2 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-heading text-4xl font-bold text-foreground mb-2">
            MOTOBOX
          </h1>
          <p className="text-sm text-muted-foreground">
            Mientras cargas, ¡juega!
          </p>
        </div>

        {/* Game Container */}
        <div
          className="relative overflow-hidden rounded-2xl border-2 border-primary/50 bg-gradient-to-b from-secondary/60 to-secondary/30 shadow-2xl shadow-primary/20"
          style={{
            width: GAME_WIDTH,
            height: GAME_HEIGHT,
          }}
        >
          {/* Water effect background */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 animate-pulse bg-gradient-to-b from-blue-400 to-transparent" />
          </div>

          {/* Grid lines */}
          <div className="absolute inset-0 opacity-5">
            {[...Array(8)].map((_, i) => (
              <div
                key={`h-${i}`}
                className="absolute w-full border-t border-foreground"
                style={{ top: `${(i * GAME_HEIGHT) / 8}px` }}
              />
            ))}
          </div>

          {/* Score */}
          <div className="absolute top-4 left-4 z-20 rounded-lg bg-primary/20 backdrop-blur-sm px-3 py-2">
            <p className="text-xs uppercase tracking-widest text-primary font-semibold">
              Puntos: <span className="text-lg">{score}</span>
            </p>
          </div>

          {/* Game Over screen */}
          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-30">
              <div className="text-center">
                <div className="mb-4 text-5xl animate-pulse">💥</div>
                <h3 className="font-heading text-xl font-bold text-foreground mb-2">
                  GAME OVER
                </h3>
                <p className="text-primary font-semibold">
                  Puntuación: {score}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Cargando página...
                </p>
              </div>
            </div>
          )}

          {/* Moto */}
          <div
            className="absolute left-0 z-10 transition-all duration-75"
            style={{
              top: motoY,
              width: MOTO_WIDTH,
              height: MOTO_HEIGHT,
            }}
          >
            <div className="text-4xl drop-shadow-lg">🏍️</div>
          </div>

          {/* Cones */}
          {cones.map((cone) => (
            <div
              key={cone.id}
              className="absolute z-10"
              style={{
                left: cone.x,
                top: cone.y,
                width: CONE_WIDTH,
                height: CONE_HEIGHT,
              }}
            >
              <div className="flex items-center justify-center w-full h-full text-2xl drop-shadow-lg">
                🔴
              </div>
            </div>
          ))}

          {/* Instructions */}
          <div className="absolute bottom-4 left-4 right-4 z-20 rounded-lg bg-primary/10 backdrop-blur-sm border border-primary/30 px-3 py-2">
            <p className="text-xs text-muted-foreground text-center">
              ⬆️ ⬇️ para mover • Esquiva los conos
              {pageLoaded && <span className="text-primary ml-2">✓ Cargado</span>}
            </p>
          </div>
        </div>

        {/* Loading indicator */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0s' }} />
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.2s' }} />
          <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.4s' }} />
          <span className="text-xs text-muted-foreground ml-2">Cargando...</span>
        </div>
      </div>
    </div>
  )
}
