export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { getCompanyIncome, getEmployeeCommission, getServicePrice } from '@/lib/pricing'
import { createClient, SupabaseClient } from '@supabase/supabase-js'

type ReservationStatus = 'scheduled' | 'attended' | 'no-show' | 'cancelled' | 'past' | 'expired'

const WASHERS = ['Juan Peña', 'Sebastián González', 'Miguel Guerrero'] as const
type Washer = (typeof WASHERS)[number]

type Reservation = {
  id: string
  name: string
  phone: string
  date: string
  time: string
  service: string
  washer: Washer
  bikeModel?: string | null
  bikePlate?: string | null
  kilometers?: string | null
  chainWashed?: boolean
  waxed?: boolean
  notes: string
  freeService: boolean
  status: ReservationStatus
  attendanceStatus: 'attended' | 'no-show' | null
  cancellationReason: string | null
  cancelledAt: string | null
  rescheduledFrom: string | null
  rescheduledAt: string | null
  previousDate?: string | null
  previousTime?: string | null
  createdAt: string
  updatedAt: string
}

type PassportInfo = {
  bikeModel: string
  bikePlate: string
  washes: number
  lastWash: string | null
  lastChainWash: string | null
  lastWax: string | null
  nextFreeWashIn: number
  isFreeService: boolean
}

const DATA_FILE = path.join(process.cwd(), 'data', 'reservations.json')
const ADMIN_CODE = process.env.ADMIN_CODE || 'MOTOBOXADMIN123'
const RETENTION_DAYS = 32
const IS_PRODUCTION = process.env.NODE_ENV === 'production'

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY
const SUPABASE_KEY_NAME = process.env.SUPABASE_SERVICE_ROLE_KEY ? 'SUPABASE_SERVICE_ROLE_KEY' : process.env.SUPABASE_KEY ? 'SUPABASE_KEY' : process.env.NEXT_PUBLIC_SUPABASE_KEY ? 'NEXT_PUBLIC_SUPABASE_KEY' : 'none'
const useSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY)
let supabase: SupabaseClient | null = null
if (useSupabase) {
  try {
    supabase = createClient(SUPABASE_URL!, SUPABASE_KEY!)
    console.log('[reservations] Supabase client initialized')
  } catch (e) {
    console.error('[reservations] Supabase init failed', e)
    supabase = null
  }
}

console.log('[reservations] env status', {
  NODE_ENV: process.env.NODE_ENV,
  hasSupabaseUrl: Boolean(SUPABASE_URL),
  hasSupabaseKey: Boolean(SUPABASE_KEY),
  supabaseKeyName: SUPABASE_KEY_NAME,
  useSupabase,
  isProduction: IS_PRODUCTION,
})

function logServerError(context: string, error: unknown) {
  try {
    console.error(`[reservations] ${context}:`, error)
  } catch (e) {
    // ignore
  }
}

// Module-level log to help diagnose initialization/runtime issues in production
try {
  // eslint-disable-next-line no-console
  console.log('[reservations] module loaded', { NODE_ENV: process.env.NODE_ENV })
} catch (e) {
  // ignore
}

// Obtiene la fecha de hoy en formato local (no UTC)
function getTodayDateLocal(): string {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getDateOnly(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Genera todos los slots disponibles del día (8:00 - 20:30 cada 30 minutos)
function buildTimeSlots(): string[] {
  const slots: string[] = []
  for (let totalMinutes = 8 * 60; totalMinutes <= 20 * 60 + 30; totalMinutes += 30) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    slots.push(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`)
  }
  return slots
}

function parseReservationDateTime(date?: string, time?: string) {
  if (!date || !time) return null
  const parsed = new Date(`${date}T${time}`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function isReservationPast(date: string, time: string, now: Date): boolean {
  const slotTime = parseReservationDateTime(date, time)
  if (!slotTime) return false
  return now.getTime() > slotTime.getTime()
}

function shouldPruneReservation(reservation: Reservation, now: Date): boolean {
  if (!reservation.createdAt) return false

  const createdAt = new Date(reservation.createdAt)
  if (Number.isNaN(createdAt.getTime())) return false

  const ageInDays = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
  return (reservation.status === 'past' || reservation.status === 'expired') && ageInDays > RETENTION_DAYS
}

// Determina si un slot está expirado (15+ minutos pasaron desde su hora)
// Solo para el día actual
function isSlotExpired(date: string, time: string, now: Date): boolean {
  const today = getTodayDateLocal()
  if (date !== today) return false

  const slotTime = parseReservationDateTime(date, time)
  if (!slotTime) return false

  const expirationTime = new Date(slotTime.getTime() + 15 * 60 * 1000)
  return now.getTime() > expirationTime.getTime()
}

// Obtiene todos los horarios que quedaron libres y expiraron para una fecha
function getExpiredSlots(
  date: string,
  reservations: Reservation[],
  now: Date,
): Array<{ time: string; date: string }> {
  // Si no es hoy, no hay slots expirados
  const today = getTodayDateLocal()
  if (date !== today) return []

  const allSlots = buildTimeSlots()
  const reservedTimes = reservations
    .filter((r) => r.date === date && r.status !== 'cancelled')
    .map((r) => r.time)

  const expiredSlots: Array<{ time: string; date: string }> = []
  for (const slot of allSlots) {
    if (!reservedTimes.includes(slot) && isSlotExpired(date, slot, now)) {
      expiredSlots.push({ time: slot, date })
    }
  }

  return expiredSlots
}

async function readReservations(): Promise<Reservation[]> {
  try {
    if (useSupabase && supabase) {
      const { data, error } = await supabase.from('reservations').select('*')
      if (error) {
        logServerError('supabase.select', error)
        return []
      }
      // Map DB rows (any) to Reservation
      const now = new Date()
      const normalized = (data as any[]).map((item) => normalizeReservation(item, now))
      const pruned = normalized.filter((item) => !shouldPruneReservation(item, now))
      return pruned.sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
    }

    if (IS_PRODUCTION) {
      const errorMessage = 'Missing Supabase configuration in production: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY / SUPABASE_KEY not set.'
      logServerError('readReservations', errorMessage)
      throw new Error(errorMessage)
    }

    const file = await fs.readFile(DATA_FILE, 'utf8')
    const parsed = JSON.parse(file) as Array<Partial<Reservation>>
    const now = new Date()
    const normalized = parsed.map((item) => normalizeReservation(item, now))
    const pruned = normalized.filter((item) => !shouldPruneReservation(item, now))

    if (pruned.length !== normalized.length) {
      await writeReservations(pruned)
    }

    return pruned.sort((a, b) => new Date(`${a.date}T${b.time}`).getTime() - new Date(`${a.date}T${b.time}`).getTime())
  } catch (err) {
    logServerError('readReservations', err)
    return []
  }
}

async function writeReservations(reservations: Reservation[]) {
  if (IS_PRODUCTION) {
    const errorMessage = 'Attempted file write in production. This is not allowed in serverless environments.'
    logServerError('writeReservations', errorMessage)
    throw new Error(errorMessage)
  }

  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true })
  await fs.writeFile(DATA_FILE, JSON.stringify(reservations, null, 2), 'utf8')
}

function generateReservationId() {
  return `MB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
}

function formatDate(dateString: string | null) {
  if (!dateString) return null
  const date = new Date(dateString)
  return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

function normalizeReservation(item: Partial<Reservation>, now: Date): Reservation {
  let status: ReservationStatus = item.status ?? 'scheduled'

  if (status === 'cancelled') {
    status = 'cancelled'
  } else if (status === 'attended' || status === 'no-show' || status === 'expired' || status === 'past') {
    status = status
  } else {
    status = isReservationPast(item.date ?? '', item.time ?? '', now) ? 'past' : 'scheduled'
  }

  return {
    id: item.id ?? generateReservationId(),
    name: item.name ?? '',
    phone: item.phone ?? '',
    date: item.date ?? '',
    time: item.time ?? '',
    service: item.service ?? 'Lavado Básico',
    washer: (item.washer ?? WASHERS[0]) as Washer,
    bikeModel: item.bikeModel ?? null,
    bikePlate: item.bikePlate ?? null,
    kilometers: item.kilometers ?? null,
    chainWashed: Boolean(item.chainWashed),
    waxed: Boolean(item.waxed),
    notes: item.notes ?? '',
    freeService: Boolean(item.freeService),
    status,
    attendanceStatus: item.attendanceStatus ?? null,
    cancellationReason: item.cancellationReason ?? null,
    cancelledAt: item.cancelledAt ?? null,
    rescheduledFrom: item.rescheduledFrom ?? null,
    rescheduledAt: item.rescheduledAt ?? null,
    createdAt: item.createdAt ?? now.toISOString(),
    updatedAt: item.updatedAt ?? item.createdAt ?? now.toISOString(),
  }
}

function matchesPerson(reservation: Reservation, phone: string, bikePlateMaybe?: string | null, nameMaybe?: string | null) {
  const normalizedPhone = phone.trim().toLowerCase()
  const normalizedName = nameMaybe?.trim().toLowerCase() ?? ''

  const samePhone = reservation.phone.trim().toLowerCase() === normalizedPhone
  const sameName = Boolean(normalizedName) && reservation.name.trim().toLowerCase() === normalizedName

  // Identificar por nombre + teléfono (ambos deben coincidir) o solo por teléfono
  return (sameName && samePhone) || (samePhone && !normalizedName)
}

function computePassport(
  reservations: Reservation[],
  phone: string,
  bikePlateMaybe?: string | null,
  bikeModelMaybe?: string | null,
  nameMaybe?: string | null,
): PassportInfo {
  const matching = reservations.filter((item) => matchesPerson(item, phone, bikePlateMaybe, nameMaybe))
  // Solo contar lavadas completadas (status === 'attended')
  const countedVisits = matching.filter((item) => item.status === 'attended')

  const washes = countedVisits.length
  const sortByDateDesc = [...countedVisits].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  const lastWash = sortByDateDesc[0]?.createdAt ?? null
  const lastChainWash = sortByDateDesc.find((item) => item.chainWashed)?.createdAt ?? null
  const lastWax = sortByDateDesc.find((item) => item.waxed)?.createdAt ?? null
  // isFreeService es true cuando alcanza exactamente 7 lavadas (ya cumplió las 7)
  const isFreeService = washes === 7
  // Próxima lavada gratis: si ya completó 7, cuenta desde 1 otra vez
  const nextFreeWashIn = washes >= 7 ? 7 - (washes % 7) : 7 - washes

  return {
    bikeModel: bikeModelMaybe ?? (matching[0]?.bikeModel ?? ''),
    bikePlate: bikePlateMaybe ?? (matching[0]?.bikePlate ?? ''),
    washes,
    lastWash: formatDate(lastWash),
    lastChainWash: formatDate(lastChainWash),
    lastWax: formatDate(lastWax),
    nextFreeWashIn,
    isFreeService,
  }
}

type AccountingEntry = {
  id: string
  date: string
  name: string
  service: string
  washer: Washer
  price: number
  employeeCommission: number
  companyIncome: number
}

type AccountingSummary = {
  date: string
  services: number
  grossRevenue: number
  employeePayment: number
  companyIncome: number
}

function buildAccountingData(reservations: Reservation[]) {
  const attended = reservations.filter((item) => item.status === 'attended')
  const entries: AccountingEntry[] = attended.map((item) => {
    const price = getServicePrice(item.service)
    return {
      id: item.id,
      date: item.date,
      name: item.name,
      service: item.service,
      washer: item.washer,
      price,
      employeeCommission: getEmployeeCommission(price),
      companyIncome: getCompanyIncome(price),
    }
  })

  const dailySummary = entries.reduce<Record<string, AccountingSummary>>((acc, entry) => {
    const current = acc[entry.date] ?? {
      date: entry.date,
      services: 0,
      grossRevenue: 0,
      employeePayment: 0,
      companyIncome: 0,
    }

    current.services += 1
    current.grossRevenue += entry.price
    current.employeePayment += entry.employeeCommission
    current.companyIncome += entry.companyIncome
    acc[entry.date] = current
    return acc
  }, {})

  return {
    entries: entries.sort((a, b) => new Date(`${a.date}T00:00:00`).getTime() - new Date(`${b.date}T00:00:00`).getTime()),
    dailySummary: Object.values(dailySummary).sort((a, b) => new Date(`${a.date}T00:00:00`).getTime() - new Date(`${b.date}T00:00:00`).getTime()),
  }
}

async function saveReservations(reservations: Reservation[]) {
  if (useSupabase && supabase) {
    try {
      // replace strategy: upsert each reservation by id
      const rows = reservations.map((r) => ({ ...r }))
      const { error } = await supabase.from('reservations').upsert(rows)
      if (error) logServerError('supabase.upsert', error)
    } catch (e) {
      logServerError('saveReservations.supabase', e)
    }
    return
  }

  await writeReservations(reservations)
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const adminCode = url.searchParams.get('adminCode')
    const availability = url.searchParams.get('availability')
    const date = url.searchParams.get('date')
    const washer = url.searchParams.get('washer') as Washer | null
    const now = new Date()

    if (adminCode === ADMIN_CODE) {
      const reservations = await readReservations()
      const activeReservations = reservations.filter((item) => item.status === 'scheduled')
      const pastReservations = reservations.filter((item) => item.status !== 'scheduled')
      
      // Obtener slots expirados de hoy (sin filtro de lavador, el admin ve todos)
      const expiredSlots = getExpiredSlots(getTodayDateLocal(), reservations, now)
      const expiredCount = expiredSlots.length

      return NextResponse.json({
        reservations,
        activeReservations,
        pastReservations,
        expiredSlots,
        accounting: buildAccountingData(reservations),
        summary: {
          active: activeReservations.length,
          past: pastReservations.length,
          attended: reservations.filter((item) => item.status === 'attended').length,
          noShow: reservations.filter((item) => item.status === 'no-show').length,
          cancelled: reservations.filter((item) => item.status === 'cancelled').length,
          expired: expiredCount,
        },
      })
    }

    const excludeId = url.searchParams.get('excludeId')
    if (availability === '1') {
      const reservations = await readReservations()
      const filtered = reservations.filter((item) => {
        const isSameDate = !date || item.date === date
        const isSameWasher = !washer || item.washer === washer
        const isActive = item.status === 'scheduled'
        const isDifferentReservation = !excludeId || item.id !== excludeId
        return isSameDate && isSameWasher && isActive && isDifferentReservation
      })

      return NextResponse.json(filtered)
    }

    const phone = url.searchParams.get('phone')
    const id = url.searchParams.get('id')
    if (!phone || !id) {
      return NextResponse.json({ error: 'Faltan teléfono o código de reserva.' }, { status: 400 })
    }

    const reservations = await readReservations()
    const found = reservations.find((item) => item.phone === phone && item.id === id)
    if (!found) {
      return NextResponse.json({ error: 'No se encontró la reserva con esos datos.' }, { status: 404 })
    }

    const passport = computePassport(reservations, found.phone, found.bikePlate, found.bikeModel, found.name)
    return NextResponse.json({ reservation: found, passport })
  } catch (err) {
    logServerError('GET', err)
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, date, time, service, washer, bikeModel, bikePlate, kilometers, chainWashed, waxed, notes } = body || {}

    if (!name || !phone || !date || !time || !service || !washer) {
      return NextResponse.json({ error: 'Datos incompletos para crear la reserva.' }, { status: 400 })
    }

    if (!WASHERS.includes(washer)) {
      return NextResponse.json({ error: 'Lavador seleccionado no válido.' }, { status: 400 })
    }

    const reservations = await readReservations()
    // Validar conflicto: misma fecha, hora Y lavador
    const slotConflict = reservations.some(
      (item) => item.date === date && item.time === time && item.washer === washer && item.status === 'scheduled',
    )
    if (slotConflict) {
      return NextResponse.json({ error: 'Ese horario ya está ocupado con este lavador.' }, { status: 409 })
    }

    const matching = reservations.filter((item) => matchesPerson(item, phone, bikePlate, name))
    // Contar solo lavadas completadas (attended) para ver si es la 7ª
    const attendedCount = matching.filter((item) => item.status === 'attended').length
    // Nueva reservación será: attendedCount + 1
    const washNumberForThisReservation = attendedCount + 1
    const isFreeService = washNumberForThisReservation === 7
    const now = new Date()

    const reservation: Reservation = {
      id: generateReservationId(),
      name,
      phone,
      date,
      time,
      service,
      washer,
      bikeModel: bikeModel ?? null,
      bikePlate: bikePlate ?? null,
      kilometers: kilometers ?? null,
      chainWashed: Boolean(chainWashed),
      waxed: Boolean(waxed),
      notes: notes || '',
      freeService: isFreeService,
      status: 'scheduled',
      attendanceStatus: null,
      cancellationReason: null,
      cancelledAt: null,
      rescheduledFrom: null,
      rescheduledAt: null,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }

    reservations.push(reservation)
    await saveReservations(reservations)
    const passport = computePassport(reservations, phone, bikePlate, name)

    return NextResponse.json({ reservation, passport })
  } catch (err) {
    logServerError('POST', err)
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, adminCode, id, phone, date, time, reason } = body || {}

    if (!id) {
      return NextResponse.json({ error: 'Debes indicar el código de la reserva.' }, { status: 400 })
    }

    const reservations = await readReservations()
    const index = reservations.findIndex((item) => item.id === id)
    if (index === -1) {
      return NextResponse.json({ error: 'No se encontró la reserva.' }, { status: 404 })
    }

    const reservation = reservations[index]
    const now = new Date()

    if (action === 'mark-attended' || action === 'mark-no-show') {
      if (adminCode !== ADMIN_CODE) {
        return NextResponse.json({ error: 'Código administrativo incorrecto.' }, { status: 403 })
      }

      if (reservation.status === 'cancelled' || reservation.status === 'attended' || reservation.status === 'no-show') {
        return NextResponse.json({ error: 'Esta reserva ya fue cerrada.' }, { status: 409 })
      }

      reservation.status = action === 'mark-attended' ? 'attended' : 'no-show'
      reservation.attendanceStatus = action === 'mark-attended' ? 'attended' : 'no-show'
      reservation.updatedAt = now.toISOString()
      await saveReservations(reservations)

      return NextResponse.json({ reservation })
    }

    if (action === 'cancel') {
      if (!phone || !reason) {
        return NextResponse.json({ error: 'Falta teléfono o motivo de cancelación.' }, { status: 400 })
      }

      if (reservation.phone !== phone) {
        return NextResponse.json({ error: 'Los datos no coinciden con la reserva.' }, { status: 403 })
      }

      if (reservation.status !== 'scheduled') {
        return NextResponse.json({ error: 'Esta reserva ya no se puede cancelar.' }, { status: 409 })
      }

      reservation.status = 'cancelled'
      reservation.attendanceStatus = null
      reservation.cancellationReason = reason
      reservation.cancelledAt = now.toISOString()
      reservation.updatedAt = now.toISOString()
      await saveReservations(reservations)

      return NextResponse.json({ reservation })
    }

    if (action === 'reschedule') {
      if (!phone || !date || !time) {
        return NextResponse.json({ error: 'Falta teléfono, fecha o hora para reprogramar.' }, { status: 400 })
      }

      if (reservation.phone !== phone) {
        return NextResponse.json({ error: 'Los datos no coinciden con la reserva.' }, { status: 403 })
      }

      if (reservation.status !== 'scheduled') {
        return NextResponse.json({ error: 'Esta reserva ya no se puede reprogramar.' }, { status: 409 })
      }

      const selectedDateTime = parseReservationDateTime(date, time)
      if (!selectedDateTime) {
        return NextResponse.json({ error: 'La nueva fecha o hora no son válidas.' }, { status: 400 })
      }

      if (selectedDateTime.getTime() < now.getTime()) {
        return NextResponse.json({ error: 'No puedes reprogramar a una fecha o hora pasada.' }, { status: 409 })
      }

      const conflict = reservations.some(
        (item) => item.id !== reservation.id && item.date === date && item.time === time && item.washer === reservation.washer && item.status === 'scheduled',
      )
      if (conflict) {
        return NextResponse.json({ error: 'Ese horario ya está ocupado con este lavador.' }, { status: 409 })
      }

      reservation.rescheduledFrom = `${reservation.date} ${reservation.time}`
      reservation.rescheduledAt = now.toISOString()
      reservation.previousDate = reservation.date
      reservation.previousTime = reservation.time
      reservation.date = date
      reservation.time = time
      reservation.updatedAt = now.toISOString()
      await saveReservations(reservations)

      const passport = computePassport(reservations, reservation.phone, reservation.bikePlate, reservation.bikeModel, reservation.name)

      return NextResponse.json({ reservation, passport })
    }

    return NextResponse.json({ error: 'Acción no soportada.' }, { status: 400 })
  } catch (err) {
    logServerError('PATCH', err)
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 })
  }
}
