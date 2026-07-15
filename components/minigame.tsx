'use client'

import { useState, useEffect, useRef } from 'react'
import { RotateCcw } from 'lucide-react'

interface Cone {
  id: number
  x: number
  y: number
}

interface MotoPosition {
  y: number
}

export function Minigame() {
  const [motoY, setMotoY] = useState(150)
  const [cones, setCones] = useState<Cone[]>([])
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const coneIdRef = useRef(0)
  const gameLoopRef = useRef<NodeJS.Timeout>()
  const coneGeneratorRef = useRef<NodeJS.Timeout>()

  const MOTO_WIDTH = 40
  const MOTO_HEIGHT = 40
  const CONE_WIDTH = 30
  const CONE_HEIGHT = 30
  const GAME_HEIGHT = 400
  const GAME_WIDTH = 600

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!gameStarted) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          startGame()
        }
        return
      }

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
  }, [gameStarted, gameOver])

  // Start game
  const startGame = () => {
    setGameStarted(true)
    setGameOver(false)
    setScore(0)
    setMotoY(150)
    setCones([])
    coneIdRef.current = 0
  }

  // Reset game
  const resetGame = () => {
    setGameStarted(false)
    setGameOver(false)
    setScore(0)
    setMotoY(150)
    setCones([])
  }

  // Generate cones
  useEffect(() => {
    if (!gameStarted || gameOver) return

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
  }, [gameStarted, gameOver])

  // Game loop - move cones and check collisions
  useEffect(() => {
    if (!gameStarted || gameOver) return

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

        // Count score for passed cones
        newCones.forEach((cone) => {
          if (cone.x === 0) {
            setScore((prev) => prev + 1)
          }
        })

        return newCones
      })
    }, 30)

    return () => clearInterval(gameLoopRef.current)
  }, [gameStarted, gameOver, motoY])

  return (
    <section id="minijuego" className="relative overflow-hidden bg-background py-24">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -bottom-40 left-1/2 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px] animate-float" />
      </div>

      <div className="relative mx-auto max-w-4xl px-6">
        {/* Title */}
        <div className="mb-12 flex flex-col items-center gap-3 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary animate-fade-in-up">
            Minijuego
          </span>
          <h2 className="font-heading text-3xl font-bold uppercase tracking-tight text-foreground sm:text-4xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Esquiva los conos 🏍️
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Controla tu moto con las flechas o WASD. ¿Cuántos conos puedes esquivar?
          </p>
        </div>

        {/* Game Container */}
        <div className="mx-auto max-w-2xl">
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

            {/* Score Display */}
            <div className="absolute top-4 left-4 z-20 rounded-lg bg-primary/20 backdrop-blur-sm px-3 py-2">
              <p className="text-xs uppercase tracking-widest text-primary font-semibold">
                Puntuación: <span className="text-lg font-bold">{score}</span>
              </p>
            </div>

            {!gameStarted ? (
              // Start screen
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm z-30">
                <div className="text-center">
                  <div className="mb-6 text-6xl animate-bounce">🏍️</div>
                  <h3 className="font-heading text-2xl font-bold text-foreground mb-2">
                    ¡LISTO PARA JUGAR!
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Presiona ESPACIO o ENTER para comenzar
                  </p>
                  <button
                    onClick={startGame}
                    className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold uppercase text-primary-foreground transition-all hover:scale-110 hover:shadow-lg hover:shadow-primary/50"
                  >
                    Comenzar
                  </button>
                </div>
              </div>
            ) : gameOver ? (
              // Game Over screen
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-30">
                <div className="text-center">
                  <div className="mb-6 text-6xl animate-pulse">💥</div>
                  <h3 className="font-heading text-2xl font-bold text-foreground mb-2">
                    ¡GAME OVER!
                  </h3>
                  <p className="text-lg text-primary font-semibold mb-6">
                    Puntuación Final: {score}
                  </p>
                  <button
                    onClick={resetGame}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold uppercase text-primary-foreground transition-all hover:scale-110 hover:shadow-lg hover:shadow-primary/50"
                  >
                    <RotateCcw className="size-4" />
                    Reintentar
                  </button>
                </div>
              </div>
            ) : null}

            {/* Moto */}
            <div
              className="absolute left-0 z-10 transition-all duration-75"
              style={{
                top: motoY,
                width: MOTO_WIDTH,
                height: MOTO_HEIGHT,
              }}
            >
              <div className="relative w-full h-full flex items-center justify-center">
                <div className="text-4xl drop-shadow-lg">🏍️</div>
                <div className="absolute inset-0 rounded-lg bg-primary/20 blur-md opacity-0 animate-pulse" />
              </div>
            </div>

            {/* Cones */}
            {cones.map((cone) => (
              <div
                key={cone.id}
                className="absolute z-10 transition-none"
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

            {/* Instructions overlay during game */}
            {gameStarted && !gameOver && (
              <div className="absolute bottom-4 left-4 right-4 z-20 rounded-lg bg-primary/10 backdrop-blur-sm border border-primary/30 px-3 py-2">
                <p className="text-xs text-muted-foreground text-center">
                  ⬆️ Arriba / ⬇️ Abajo • <span className="text-primary font-semibold">Esquiva los conos</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 text-sm">
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold text-foreground mb-2">🎮 Controles</h4>
            <ul className="space-y-1 text-muted-foreground text-xs">
              <li>⬆️ Flecha Arriba / W - Subir</li>
              <li>⬇️ Flecha Abajo / S - Bajar</li>
              <li>ESPACIO - Comenzar/Reintentar</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-card p-4">
            <h4 className="font-semibold text-foreground mb-2">🎯 Objetivo</h4>
            <ul className="space-y-1 text-muted-foreground text-xs">
              <li>✔️ Esquiva los conos rojos</li>
              <li>📊 Gana puntos por cada cono pasado</li>
              <li>💥 Si chocas, ¡se acabó!</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
