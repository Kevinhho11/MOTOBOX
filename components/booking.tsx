'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, CheckCircle, Clock, Sparkles, X, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

const WASHERS = ['Juan Peña', 'Sebastián González', 'Miguel Guerrero'] as const
type Washer = (typeof WASHERS)[number]

const bookingServices = [
  {
    title: 'Lavado Básico',
    desc: 'Lavado rápido y efectivo para mantener tu moto limpia.',
    duration: '45m',
  },
  {
    title: 'Lavado Premium',
    desc: 'Lavado completo con secado manual y brillo extra.',
    duration: '1h 15m',
  },
  {
    title: 'Desengrase',
    desc: 'Limpieza profunda del motor, la cadena y partes mecánicas.',
    duration: '1h',
  },
  {
    title: 'Lavado Express',
    desc: 'Lavado veloz y eficiente en menos de 45 minutos.',
    duration: '45m',
  },
]

const buildTimeSlots = () => {
  const slots: string[] = []
  for (let totalMinutes = 8 * 60; totalMinutes <= 20 * 60 + 30; totalMinutes += 30) {
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    slots.push(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`)
  }
  return slots
}

const timeSlots = buildTimeSlots()

function getStoredSelectedService() {
  if (typeof window === 'undefined') return bookingServices[0]
  const saved = window.localStorage.getItem('motobox-selected-service')
  return bookingServices.find((service) => service.title === saved) ?? bookingServices[0]
}

function setStoredSelectedService(service: (typeof bookingServices)[number]) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem('motobox-selected-service', service.title)
  window.dispatchEvent(new CustomEvent('motobox-service-selected', { detail: service.title }))
}

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

type BookingState = {
  name: string
  phone: string
  date: string
  time: string
  washer: Washer
  notes: string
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

type Reservation = {
  id: string
  name: string
  phone: string
  date: string
  time: string
  service: string
  washer: Washer
  bikeModel: string | null
  bikePlate: string | null
  kilometers: string | null
  chainWashed: boolean
  waxed: boolean
  notes: string
  status: 'scheduled' | 'attended' | 'no-show' | 'cancelled' | 'past'
  attendanceStatus: 'attended' | 'no-show' | null
  cancellationReason: string | null
  createdAt: string
}

const initialState: BookingState = {
  name: '',
  phone: '',
  date: getTodayDate(),
  time: timeSlots[0] ?? '',
  washer: WASHERS[0],
  notes: '',
}

export function Booking() {
  const [selectedService, setSelectedService] = useState(getStoredSelectedService)
  const [booking, setBooking] = useState<BookingState>(initialState)
  const [confirmation, setConfirmation] = useState<string>('')
  const [notificationType, setNotificationType] = useState<'success' | 'error' | ''>('')
  const [reservationId, setReservationId] = useState('')
  const [passport, setPassport] = useState<PassportInfo | null>(null)
  const [formError, setFormError] = useState<string>('')
  const [lookupPhone, setLookupPhone] = useState('')
  const [lookupId, setLookupId] = useState('')
  const [nameError, setNameError] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [lookupPhoneError, setLookupPhoneError] = useState('')
  const [lookupResult, setLookupResult] = useState<Reservation | null>(null)
  const [lookupError, setLookupError] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingAction, setLoadingAction] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showLookupModal, setShowLookupModal] = useState(false)
  const [availableTimes, setAvailableTimes] = useState<string[]>(timeSlots)
  const [rescheduleAvailableTimes, setRescheduleAvailableTimes] = useState<string[]>(timeSlots)
  const [rescheduleDate, setRescheduleDate] = useState(getTodayDate())
  const [rescheduleTime, setRescheduleTime] = useState(timeSlots[0] ?? '')
  const [cancelReason, setCancelReason] = useState('')
  const [rescheduleMessage, setRescheduleMessage] = useState('')
  const [cancelMessage, setCancelMessage] = useState('')

  const canSubmit = Boolean(booking.name && booking.phone && booking.date && booking.time && booking.washer)

  const selectService = (service: (typeof bookingServices)[number]) => {
    setSelectedService(service)
    setStoredSelectedService(service)
  }

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<string | undefined>
      const title = customEvent.detail
      const service = bookingServices.find((item) => item.title === title) ?? getStoredSelectedService()
      setSelectedService(service)
    }

    window.addEventListener('motobox-service-selected', handler as EventListener)
    return () => window.removeEventListener('motobox-service-selected', handler as EventListener)
  }, [])

  useEffect(() => {
    setStoredSelectedService(selectedService)
  }, [selectedService])

  useEffect(() => {
    void loadAvailability(booking.date, booking.washer, 'booking')
  }, [booking.date, booking.washer, showBookingModal])

  useEffect(() => {
    if (showLookupModal && lookupResult?.status === 'scheduled') {
      void loadAvailability(rescheduleDate, lookupResult.washer, 'reschedule', lookupResult.id)
    }
  }, [showLookupModal, lookupResult?.id, lookupResult?.washer, rescheduleDate])

  useEffect(() => {
    if (showLookupModal && lookupResult?.status === 'scheduled') {
      void loadAvailability(rescheduleDate, lookupResult.washer, 'reschedule', lookupResult.id)
    }
  }, [showLookupModal, lookupResult?.id, lookupResult?.washer, rescheduleDate])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (showBookingModal) {
          setShowBookingModal(false)
        }
        if (showLookupModal) {
          setShowLookupModal(false)
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = showBookingModal || showLookupModal ? 'hidden' : ''

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [showBookingModal, showLookupModal])

  async function loadAvailability(date: string, washer: Washer, mode: 'booking' | 'reschedule' = 'booking', excludeId?: string): Promise<string[]> {
    if (!date || !washer) return []
    try {
      const res = await fetch(`/api/reservations?availability=1&date=${encodeURIComponent(date)}&washer=${encodeURIComponent(washer)}${excludeId ? `&excludeId=${encodeURIComponent(excludeId)}` : ''}`)
      const data = await res.json()
      if (!res.ok) return []
      
      const now = new Date()
      const today = new Date()
      const year = today.getFullYear()
      const month = String(today.getMonth() + 1).padStart(2, '0')
      const day = String(today.getDate()).padStart(2, '0')
      const todayStr = `${year}-${month}-${day}`
      const isToday = date === todayStr
      
      const occupied = (data as Reservation[]).filter((item) => item.status !== 'cancelled' && item.status !== 'past').map((item) => item.time)
      
      // Filtrar horarios disponibles
      let nextTimes = timeSlots.filter((slot) => !occupied.includes(slot))
      
      // Si es hoy, excluir horarios que ya pasaron
      if (isToday) {
        nextTimes = nextTimes.filter((slot) => {
          const [hours, minutes] = slot.split(':').map(Number)
          const slotTime = new Date()
          slotTime.setHours(hours, minutes, 0, 0)
          // Solo mostrar horarios que aún no han llegado
          return now.getTime() < slotTime.getTime()
        })
      }

      if (mode === 'booking') {
        setAvailableTimes(nextTimes.length ? nextTimes : [])
        if (!nextTimes.includes(booking.time)) {
          setBooking((prev) => ({ ...prev, time: nextTimes[0] ?? '' }))
        }
      } else {
        setRescheduleAvailableTimes(nextTimes.length ? nextTimes : [])
        if (!nextTimes.includes(rescheduleTime)) {
          setRescheduleTime(nextTimes[0] ?? '')
        }
      }
      return nextTimes
    } catch {
      if (mode === 'booking') {
        setAvailableTimes([])
      } else {
        setRescheduleAvailableTimes([])
      }
      return []
    }
  }

  function handleChange(field: keyof BookingState, value: string) {
    // Validar nombre: solo letras y espacios
    if (field === 'name') {
      const nameRegex = /^[a-záéíóúñA-ZÁÉÍÓÚÑ\s]*$/
      if (!nameRegex.test(value)) {
        setNameError('Escribe solo letras válidas en tu nombre')
        return
      }
      setNameError('')
    }

    // Validar teléfono: solo números
    if (field === 'phone') {
      const phoneRegex = /^[0-9]*$/
      if (!phoneRegex.test(value)) {
        setPhoneError('Escribe solo números por favor')
        return
      }
      setPhoneError('')
    }

    setBooking((prev) => ({ ...prev, [field]: value }))
  }

  function sendToWhatsApp(
    name: string,
    phone: string,
    date: string,
    time: string,
    service: string,
    reservationId: string,
    notes?: string
  ) {
    // Formato de fecha más legible
    const dateObj = new Date(date + 'T00:00:00')
    const formattedDate = dateObj.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

    // Generar mensaje con emojis
    let message = `*NUEVA RESERVA - MOTOBOX*\n\n`
    message += `👤 *Cliente:* ${name}\n`
    message += `📱 *Teléfono:* ${phone}\n`
    message += `🛵 *Servicio:* ${service}\n`
    message += `📅 *Fecha:* ${formattedDate}\n`
    message += `⏰ *Hora:* ${time}\n`
    message += `🎟️ *Código:* ${reservationId}\n`
    if (notes && notes.trim()) {
      message += `📝 *Notas:* ${notes}\n`
    }
    message += `\n✅ Reserva confirmada en el sistema`

    const whatsappNumber = '573144110953'
    const normalized = message.normalize('NFC')
    const encodedMessage = encodeURIComponent(normalized)
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`

    try {
      window.open(whatsappUrl, '_blank')
    } catch (error) {
      console.error('Error al enviar a WhatsApp:', error)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) {
      setConfirmation('Completa todos los campos para reservar tu cita.')
      setNotificationType('error')
      return
    }

    setLoading(true)
    setConfirmation('Guardando tu reserva...')
    setNotificationType('')

    const currentBookingDate = booking.date
    const currentBookingWasher = booking.washer

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: booking.name,
          phone: booking.phone,
          date: booking.date,
          time: booking.time,
          service: selectedService.title,
          washer: booking.washer,
          notes: booking.notes,
        }),
      })

      const data = await res.json()
      
      if (!res.ok) {
        setConfirmation(data?.error ?? 'No se pudo completar la reserva.')
        setNotificationType('error')
        setLoading(false)
        return
      }

      const reservationId = data.reservation.id
      const passport = data.passport ?? null
      
      await loadAvailability(currentBookingDate, currentBookingWasher, 'booking')

      setReservationId(reservationId)
      
      if (passport?.isFreeService) {
        setConfirmation('¡Felicidades, obtuviste tu 7º lavada, esta va por nuestra cuenta!. Recuerda seguir reservando tus lavadas para la proxima 7º lavada vaya por nuestra cuenta.')
      } else {
        setConfirmation(`¡Perfecto, ${booking.name}! Tu reserva para ${selectedService.title} quedó registrada con código ${reservationId}.`)
      }
      
      setNotificationType('success')
      setPassport(passport)
      setLookupPhone(booking.phone)
      setLookupId(reservationId)
      setShowBookingModal(true)

      // Enviar a WhatsApp con los datos de la reserva
      sendToWhatsApp(
        booking.name,
        booking.phone,
        booking.date,
        booking.time,
        selectedService.title,
        reservationId,
        booking.notes
      )

      setBooking(initialState)
    } catch (error) {
      setConfirmation('No se pudo completar la reserva. Intenta de nuevo.')
      setNotificationType('error')
    } finally {
      setLoading(false)
    }
  }

  async function handleLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLookupError('')
    setLookupResult(null)
    setRescheduleMessage('')
    setCancelMessage('')

    if (!lookupPhone || !lookupId) {
      setLookupError('Ingresa tu teléfono y el código de reserva.')
      return
    }

    try {
      const res = await fetch(`/api/reservations?phone=${encodeURIComponent(lookupPhone)}&id=${encodeURIComponent(lookupId)}`)
      const data = await res.json()
      if (!res.ok) {
        setLookupError(data?.error ?? 'No se encontró la reserva.')
        return
      }
      setLookupResult(data.reservation ?? null)
      setPassport(data.passport ?? null)
      if (data.reservation) {
        setRescheduleDate(data.reservation.date)
        setRescheduleTime(data.reservation.time)
      }
    } catch {
      setLookupError('Error al buscar la reserva. Intenta de nuevo.')
    }
  }

  async function handleReschedule() {
    if (!lookupResult) return
    setLoadingAction(true)
    setRescheduleMessage('')

    try {
      const res = await fetch('/api/reservations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reschedule',
          id: lookupResult.id,
          phone: lookupPhone,
          date: rescheduleDate,
          time: rescheduleTime,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setRescheduleMessage(data?.error ?? 'No fue posible reprogramar la reserva.')
        return
      }
      setLookupResult(data.reservation ?? null)
      setPassport(data.passport ?? null)
      setRescheduleMessage('Tu reserva fue reprogramada correctamente.')
    } catch {
      setRescheduleMessage('No se pudo reprogramar la reserva.')
    } finally {
      setLoadingAction(false)
    }
  }

  async function handleCancel() {
    if (!lookupResult || !cancelReason.trim()) {
      setCancelMessage('Escribe el motivo de la cancelación.')
      return
    }

    setLoadingAction(true)
    setCancelMessage('')

    try {
      const res = await fetch('/api/reservations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'cancel',
          id: lookupResult.id,
          phone: lookupPhone,
          reason: cancelReason.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setCancelMessage(data?.error ?? 'No fue posible cancelar la reserva.')
        return
      }
      setLookupResult(data.reservation ?? null)
      setCancelMessage('La reserva fue cancelada y el cupo quedó disponible.')
      setCancelReason('')
    } catch {
      setCancelMessage('No se pudo cancelar la reserva.')
    } finally {
      setLoadingAction(false)
    }
  }

  return (
    <section id="reserva" className="relative overflow-hidden bg-background py-24">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[650px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="mb-12 grid gap-8 lg:grid-cols-[1.25fr_0.95fr]">
          <div className="reveal space-y-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.35em] text-primary">
              <Sparkles className="size-4 text-primary" /> Reserva y servicios
            </span>
            <div>
              <h2 className="font-heading text-4xl font-bold uppercase tracking-tight text-foreground sm:text-5xl">
                Reserva tu lavado de moto
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
                Selecciona el servicio y completa los datos. La reserva quedará registrada y el administrador la verá en el panel <span className="font-semibold text-foreground">/admin</span>.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Button type="button" onClick={() => setShowBookingModal(true)} className="w-full sm:w-auto">
                Reservar cita
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowLookupModal(true)} className="w-full sm:w-auto">
                Buscar mi reserva
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Panel de administrador disponible en <span className="font-semibold text-foreground">/admin</span>.
            </p>
          </div>

          <div className="reveal rounded-[2rem] border border-border bg-card p-8 shadow-xl shadow-primary/10">
            <div className="flex flex-col gap-4">
              <div className="rounded-3xl bg-secondary/10 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-primary">Resumen en tiempo real</p>
                <h3 className="mt-3 text-2xl font-semibold text-foreground">{selectedService.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{selectedService.desc}</p>
                <div className="mt-4 flex items-center gap-3 text-sm text-foreground/80">
                  <CalendarDays className="size-5" /> {selectedService.duration}
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-background/80 p-6">
                <p className="text-sm uppercase tracking-[0.25em] text-primary">Servicio seleccionado</p>
                <p className="mt-3 text-lg font-semibold text-foreground">{selectedService.title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Selecciona un servicio abajo para preparar tu reserva.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bookingServices.map((service) => {
            const isActive = selectedService.title === service.title
            return (
              <button
                key={service.title}
                type="button"
                onClick={() => selectService(service)}
                className={`rounded-3xl border p-6 text-left transition-all duration-300 ${
                  isActive
                    ? 'border-primary bg-primary/10 shadow-lg shadow-primary/10'
                    : 'border-border bg-card hover:border-primary/50 hover:bg-secondary/10'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.25em] text-primary">Servicio</p>
                    <h3 className="mt-3 text-lg font-semibold text-foreground">{service.title}</h3>
                  </div>
                  <Clock className="size-6 text-primary" />
                </div>
                <p className="mt-4 text-sm leading-6 text-muted-foreground">{service.desc}</p>
                <div className="mt-5 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                  {service.duration}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {showBookingModal ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowBookingModal(false)
            }
          }}
        >
          <div className="relative max-h-[calc(100vh-2rem)] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-border bg-background p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowBookingModal(false)}
              className="absolute right-5 top-5 rounded-full border border-border bg-card p-3 text-foreground transition hover:bg-secondary"
              aria-label="Cerrar"
            >
              <X className="size-5" />
            </button>
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-primary">Reserva de lavado</p>
                <h2 className="mt-3 text-3xl font-heading font-bold uppercase tracking-tight text-foreground">
                  Completa tu cita
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Llena los datos y recibe tu código de reserva. La reserva quedará registrada y el administrador la verá en el panel <span className="font-semibold text-foreground">/admin</span>.
                </p>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-foreground">
                    Nombre completo
                    <input
                      type="text"
                      value={booking.name}
                      onChange={(event) => handleChange('name', event.target.value)}
                      placeholder="Ej. Juan Pérez"
                      className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    {nameError && <p className="mt-2 text-sm text-red-500">{nameError}</p>}
                  </label>
                  <label className="block text-sm text-foreground">
                    Teléfono
                    <input
                      type="tel"
                      value={booking.phone}
                      onChange={(event) => handleChange('phone', event.target.value)}
                      placeholder="Ej. 3144110953"
                      className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    {phoneError && <p className="mt-2 text-sm text-red-500">{phoneError}</p>}
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-foreground">
                    Fecha
                    <input
                      type="date"
                      value={booking.date}
                      onChange={(event) => handleChange('date', event.target.value)}
                      min={getTodayDate()}
                      className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </label>
                  <label className="block text-sm text-foreground">
                    Hora
                    <select
                      value={booking.time}
                      onChange={(event) => handleChange('time', event.target.value)}
                      className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    >
                      <option value="">Selecciona una hora</option>
                      {availableTimes.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-foreground">
                    Lavador
                    <select
                      value={booking.washer}
                      onChange={(event) => handleChange('washer', event.target.value)}
                      className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    >
                      {WASHERS.map((washer) => (
                        <option key={washer} value={washer}>
                          {washer}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="sm:col-span-2">
                    <label className="block text-sm text-foreground">
                      Servicio seleccionado
                      <div className="mt-2 rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground">{selectedService.title}</div>
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-sm text-foreground">
                      Notas adicionales (opcional)
                      <textarea
                        value={booking.notes}
                        onChange={(event) => handleChange('notes', event.target.value)}
                        placeholder="Ej. Tengo accesorio que quiero que retiren, moto con problemas en la pintura, etc."
                        className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                        rows={3}
                      />
                    </label>
                  </div>
                </div>

                <Button type="submit" className="w-full justify-center sm:w-auto" disabled={loading}>
                  {loading ? 'Guardando...' : 'Enviar reserva'}
                </Button>
              </form>

              {confirmation ? (
                <div
                  className={`rounded-3xl border px-5 py-4 text-sm shadow-sm ${
                    notificationType === 'success'
                      ? 'border-primary/30 bg-primary/5'
                      : notificationType === 'error'
                        ? 'border-destructive/30 bg-destructive/5'
                        : 'border-primary/30 bg-primary/5'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {notificationType === 'success' ? (
                      <CheckCircle className="size-5 text-primary" />
                    ) : notificationType === 'error' ? (
                      <AlertCircle className="size-5 text-destructive" />
                    ) : (
                      <CheckCircle className="size-5 text-primary" />
                    )}
                    <div className="w-full">
                      <p
                        className={`font-semibold ${
                          notificationType === 'success'
                            ? 'text-foreground'
                            : notificationType === 'error'
                              ? 'text-destructive'
                              : 'text-foreground'
                        }`}
                      >
                        {notificationType === 'success'
                          ? '✓ Reserva hecha con éxito'
                          : notificationType === 'error'
                            ? '✗ No se pudo completar la reserva'
                            : 'Reserva registrada'}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">{confirmation}</p>
                      {reservationId ? (
                        <p className="mt-2 text-xs uppercase tracking-[0.25em] text-primary">Código de reserva: {reservationId}</p>
                      ) : null}
                      {passport ? (
                        <div className="mt-4 rounded-3xl border border-border bg-background/80 p-4 text-sm text-foreground">
                          <p className="text-xs uppercase tracking-[0.25em] text-primary">Pasaporte digital</p>
                          <p className="mt-2 font-semibold text-foreground">{passport.bikeModel} · {passport.bikePlate}</p>
                          <p className="mt-2 text-muted-foreground">Lavados: {passport.washes}</p>
                          <p className="text-sm text-muted-foreground">Último lavado: {passport.lastWash ?? '—'}</p>
                          <p className="text-sm text-muted-foreground">Cadena lavada: {passport.lastChainWash ?? '—'}</p>
                          <p className="text-sm text-muted-foreground">Último encerado: {passport.lastWax ?? '—'}</p>
                          <p className="mt-3 text-sm font-semibold text-primary">
                            {passport.isFreeService ? '¡Tu servicio actual es gratis!' : `Faltan ${passport.nextFreeWashIn} lavadas para la gratis`}
                          </p>
                        </div>
                      ) : null}
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Button type="button" onClick={() => { setShowLookupModal(true); setShowBookingModal(false) }}>
                          Revisar mi cita
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => setShowBookingModal(false)}>
                          Cerrar
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {showLookupModal ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowLookupModal(false)
            }
          }}
        >
          <div className="relative max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-border bg-background p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowLookupModal(false)}
              className="absolute right-5 top-5 rounded-full border border-border bg-card p-3 text-foreground transition hover:bg-secondary"
              aria-label="Cerrar"
            >
              <X className="size-5" />
            </button>
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-primary">Buscar reserva</p>
                <h2 className="mt-3 text-3xl font-heading font-bold uppercase tracking-tight text-foreground">
                  Revisa tu cita rápidamente
                </h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  Ingresa tu teléfono y el código de reserva para ver tus datos sin crear una cuenta.
                </p>
              </div>
              <form className="space-y-4" onSubmit={handleLookup}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-foreground">
                    Teléfono
                    <input
                      type="tel"
                      value={lookupPhone}
                      onChange={(event) => {
                        const value = event.target.value
                        const phoneRegex = /^[0-9]*$/
                        if (!phoneRegex.test(value)) {
                          setLookupPhoneError('Escribe solo números por favor')
                          return
                        }
                        setLookupPhoneError('')
                        setLookupPhone(value)
                      }}
                      placeholder="Ej. 3144110953"
                      className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                    {lookupPhoneError && <p className="mt-2 text-sm text-red-500">{lookupPhoneError}</p>}
                  </label>
                  <label className="block text-sm text-foreground">
                    Código de reserva
                    <input
                      type="text"
                      value={lookupId}
                      onChange={(event) => setLookupId(event.target.value)}
                      placeholder="Ej. MB-ABC123"
                      className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                    />
                  </label>
                </div>
                <Button type="submit" className="w-full justify-center sm:w-auto">
                  Buscar mi reserva
                </Button>
              </form>

              {lookupError ? <p className="text-sm font-medium text-destructive">{lookupError}</p> : null}

              {lookupResult ? (
                <div className="rounded-3xl border border-primary/20 bg-primary/5 p-5 text-sm text-foreground">
                  <div className="sticky top-0 z-10 -mx-1 rounded-2xl bg-background/95 p-3 backdrop-blur">
                    <p className="text-xs uppercase tracking-[0.25em] text-primary">Reserva encontrada</p>
                    <p className="mt-2 font-semibold">{lookupResult.service}</p>
                    <p className="mt-1 text-muted-foreground">{lookupResult.name} · {lookupResult.phone}</p>
                    <p className="mt-2">{lookupResult.date} · {lookupResult.time}</p>
                    {lookupResult.notes ? <p className="mt-2 text-muted-foreground">Notas: {lookupResult.notes}</p> : null}
                  </div>
                  <div className="mt-4 rounded-2xl border border-border bg-background/80 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-primary">Estado</p>
                    <p className="mt-2 font-semibold text-foreground">
                      {lookupResult.status === 'scheduled' ? 'Programada' : lookupResult.status === 'cancelled' ? 'Cancelada' : lookupResult.status === 'attended' ? 'Asistió' : lookupResult.status === 'no-show' ? 'No asistió' : 'Pasada'}
                    </p>
                    {lookupResult.status === 'cancelled' && lookupResult.cancellationReason ? (
                      <p className="mt-2 text-sm text-muted-foreground">Motivo: {lookupResult.cancellationReason}</p>
                    ) : null}
                  </div>

                  {lookupResult.status === 'scheduled' ? (
                    <div className="mt-4 space-y-4">
                      <div className="rounded-2xl border border-border bg-background/70 p-4">
                        <p className="text-sm font-semibold text-foreground">Reprogramar</p>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <label className="text-sm text-foreground">
                            Fecha
                            <input
                              type="date"
                              value={rescheduleDate}
                              min={getTodayDate()}
                              onChange={(event) => setRescheduleDate(event.target.value)}
                              className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                            />
                          </label>
                          <label className="text-sm text-foreground">
                            Hora
                            <select
                              value={rescheduleTime}
                              onChange={(event) => setRescheduleTime(event.target.value)}
                              className="mt-2 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                            >
                              {rescheduleAvailableTimes.map((slot) => (
                                <option key={slot} value={slot}>{slot}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <Button type="button" className="mt-3" onClick={handleReschedule} disabled={loadingAction}>
                          {loadingAction ? 'Procesando...' : 'Guardar nueva fecha'}
                        </Button>
                      </div>

                      <div className="rounded-2xl border border-border bg-background/70 p-4">
                        <p className="text-sm font-semibold text-foreground">Cancelar reserva</p>
                        <textarea
                          value={cancelReason}
                          onChange={(event) => setCancelReason(event.target.value)}
                          placeholder="Escribe el motivo de la cancelación"
                          className="mt-3 min-h-24 w-full rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                        />
                        <Button type="button" variant="secondary" className="mt-3" onClick={handleCancel} disabled={loadingAction}>
                          {loadingAction ? 'Procesando...' : 'Cancelar reserva'}
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {rescheduleMessage ? <p className="mt-4 text-sm text-primary">{rescheduleMessage}</p> : null}
                  {cancelMessage ? <p className="mt-4 text-sm text-primary">{cancelMessage}</p> : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
