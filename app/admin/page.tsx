'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { Calendar, Download, Coins, TrendingUp, Users } from 'lucide-react'
import * as XLSX from 'xlsx'

type ReservationStatus = 'scheduled' | 'attended' | 'no-show' | 'cancelled' | 'past' | 'expired'
type TabKey = 'active' | 'attended' | 'no-show' | 'cancelled' | 'expired' | 'accounts'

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
  notes: string
  status: ReservationStatus
  attendanceStatus: 'attended' | 'no-show' | null
  cancellationReason: string | null
  createdAt: string
}

type ExpiredSlot = {
  time: string
  date: string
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

type AdminPayload = {
  reservations: Reservation[]
  activeReservations: Reservation[]
  expiredSlots: ExpiredSlot[]
  accounting: {
    entries: AccountingEntry[]
    dailySummary: AccountingSummary[]
  }
  summary: {
    active: number
    attended: number
    noShow: number
    cancelled: number
    expired: number
  }
}

export default function AdminPage() {
  const [code, setCode] = useState('')
  const [payload, setPayload] = useState<AdminPayload | null>(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [workingId, setWorkingId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabKey>('active')
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [selectedWasher, setSelectedWasher] = useState<Washer | 'all'>('all')
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  async function loadAdminData(adminCode: string, targetTab: TabKey = 'active') {
    setStatus('')
    setPayload(null)
    setLoading(true)

    try {
      const res = await fetch(`/api/reservations?adminCode=${encodeURIComponent(adminCode)}`)
      const data = await res.json()
      if (!res.ok) {
        setStatus('Código administrativo incorrecto o no autorizado.')
        setIsAuthenticated(false)
        return
      }
      setCode(adminCode)
      setPayload(data)
      setIsAuthenticated(true)
      setActiveTab(targetTab)
      setSelectedDate(new Date().toISOString().split('T')[0])
      if (Array.isArray(data?.reservations) && data.reservations.length === 0) {
        setStatus('No hay reservas registradas todavía.')
      }
    } catch {
      setStatus('Error al cargar reservas. Intenta de nuevo.')
      setIsAuthenticated(false)
    } finally {
      setLoading(false)
    }
  }

  async function handleLoad(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await loadAdminData(code, 'active')
  }

  async function handleOpenAccounts() {
    if (isAuthenticated && code) {
      window.location.href = `/admin/cuentas?adminCode=${encodeURIComponent(code)}`
      return
    }

    const requestedCode = window.prompt('Ingresa la contraseña administrativa para ver Cuentas Administrador')
    if (!requestedCode) {
      setStatus('Se requiere la clave administrativa para entrar a Cuentas Administrador.')
      return
    }

    window.location.href = `/admin/cuentas?adminCode=${encodeURIComponent(requestedCode)}`
  }

  async function handleStatusChange(reservationId: string, action: 'mark-attended' | 'mark-no-show') {
    setWorkingId(reservationId)
    try {
      const res = await fetch('/api/reservations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, adminCode: code, id: reservationId }),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus(data?.error ?? 'No fue posible actualizar la reserva.')
        return
      }
      await loadAdminData(code, activeTab === 'accounts' ? 'accounts' : activeTab)
    } catch {
      setStatus('No fue posible actualizar la reserva.')
    } finally {
      setWorkingId(null)
    }
  }

  const visibleReservations = payload
    ? activeTab === 'active'
      ? payload.activeReservations.filter((item) => item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher))
      : activeTab === 'attended'
        ? payload.reservations.filter((item) => item.status === 'attended' && item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher))
        : activeTab === 'no-show'
          ? payload.reservations.filter((item) => item.status === 'no-show' && item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher))
          : activeTab === 'cancelled'
            ? payload.reservations.filter((item) => item.status === 'cancelled' && item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher))
            : []
    : []

  const filteredAccountingEntries = useMemo(() => {
    if (!payload) return []
    return payload.accounting.entries.filter((entry) => {
      const matchesDate = !selectedDate || entry.date === selectedDate
      const matchesWasher = selectedWasher === 'all' || entry.washer === selectedWasher
      return matchesDate && matchesWasher
    })
  }, [payload, selectedDate, selectedWasher])

  const filteredAccountingSummary = useMemo(() => {
    if (!payload) return []
    return payload.accounting.dailySummary.filter((entry) => !selectedDate || entry.date === selectedDate)
  }, [payload, selectedDate])

  const visibleExpiredSlots = payload
    ? activeTab === 'expired'
      ? payload.expiredSlots.filter((item) => item.date === selectedDate)
      : []
    : []

  // Calcular summary filtrado por fecha y lavador seleccionados
  const filteredSummary = payload
    ? {
        active: payload.reservations.filter((item) => item.status === 'scheduled' && item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher)).length,
        attended: payload.reservations.filter((item) => item.status === 'attended' && item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher)).length,
        noShow: payload.reservations.filter((item) => item.status === 'no-show' && item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher)).length,
        cancelled: payload.reservations.filter((item) => item.status === 'cancelled' && item.date === selectedDate && (selectedWasher === 'all' || item.washer === selectedWasher)).length,
        expired: payload.expiredSlots.filter((item) => item.date === selectedDate).length,
      }
    : { active: 0, attended: 0, noShow: 0, cancelled: 0, expired: 0 }

  function formatDateDisplay(dateStr: string): string {
    const date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value)
  }

  function exportAccountingToExcel() {
    if (!payload) return

    const worksheetData = [
      ['Fecha', 'Nombre', 'Servicio', 'Lavador', 'Precio', 'Pago empleado', 'Ingreso empresa'],
      ...filteredAccountingEntries.map((entry) => [
        entry.date,
        entry.name,
        entry.service,
        entry.washer,
        entry.price,
        entry.employeeCommission,
        entry.companyIncome,
      ]),
    ]

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Cuentas Admin')
    XLSX.writeFile(workbook, `cuentas-admin-${selectedDate || 'todos'}.xlsx`)
  }

  function renderReservationCard(reservation: Reservation) {
    return (
      <article key={reservation.id} className="rounded-3xl border border-border bg-background/80 p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-primary">Reserva ID</p>
            <p className="text-lg font-semibold text-foreground">{reservation.id}</p>
          </div>
          <div className="rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
            {reservation.service}
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Nombre:</span> {reservation.name}</p>
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Teléfono:</span> {reservation.phone}</p>
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Fecha:</span> {reservation.date}</p>
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Hora:</span> {reservation.time}</p>
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">Lavador:</span> {reservation.washer}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
            {reservation.status === 'scheduled' ? 'Programada' : reservation.status === 'attended' ? 'Asistió' : reservation.status === 'no-show' ? 'No asistió' : reservation.status === 'cancelled' ? 'Cancelada' : 'Pasada'}
          </span>
          {reservation.cancellationReason ? <span className="text-sm text-muted-foreground">Motivo: {reservation.cancellationReason}</span> : null}
        </div>
        {reservation.status === 'scheduled' ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleStatusChange(reservation.id, 'mark-attended')}
              className="rounded-3xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              disabled={workingId === reservation.id}
            >
              {workingId === reservation.id ? 'Procesando...' : 'Asistió'}
            </button>
            <button
              type="button"
              onClick={() => void handleStatusChange(reservation.id, 'mark-no-show')}
              className="rounded-3xl border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-secondary"
              disabled={workingId === reservation.id}
            >
              {workingId === reservation.id ? 'Procesando...' : 'No asistió'}
            </button>
          </div>
        ) : null}
        {reservation.notes ? <p className="mt-4 text-sm text-muted-foreground"><span className="font-semibold text-foreground">Notas:</span> {reservation.notes}</p> : null}
      </article>
    )
  }

  function renderExpiredSlotCard(slot: ExpiredSlot) {
    return (
      <article
        key={`${slot.date}-${slot.time}`}
        className="rounded-3xl border border-orange-400/60 bg-orange-950/10 p-6 shadow-[0_0_30px_rgba(249,115,22,0.25)] transition-transform duration-500 hover:-translate-y-1 hover:shadow-[0_0_40px_rgba(249,115,22,0.45)]"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-orange-300">Horario Expirado</p>
            <p className="text-lg font-semibold text-orange-100">{slot.time}</p>
          </div>
          <div className="rounded-full border border-orange-400/70 bg-orange-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-orange-100">
            Sin reserva
          </div>
        </div>
        <div className="mt-4">
          <p className="text-sm text-orange-200"><span className="font-semibold text-orange-100">Fecha:</span> {slot.date}</p>
        </div>
        <div className="mt-4">
          <span className="inline-flex items-center rounded-full border border-orange-400/70 bg-orange-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-orange-100 shadow-[0_0_15px_rgba(249,115,22,0.2)]">
            Expirado - No fue reservado
          </span>
        </div>
        <div className="mt-5 h-1 w-full rounded-full bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 bg-[length:200%_100%] animate-[pulseGlow_3s_infinite]" />
      </article>
    )
  }

  return (
    <main className="min-h-screen bg-background py-24">
      <div className="mx-auto max-w-6xl px-6">
        <section className="rounded-[2rem] border border-border bg-card p-10 shadow-xl shadow-primary/10">
          <div className="mb-8 space-y-4">
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-primary">Panel de administrador</span>
            <h1 className="text-4xl font-heading font-bold uppercase tracking-tight text-foreground sm:text-5xl">
              Ver todas las reservas de MotoBox
            </h1>
            <p className="max-w-3xl text-base leading-8 text-muted-foreground">
              Usa tu código administrativo para acceder al listado completo de reservas, marcar asistencias y gestionar cancelaciones de forma rápida.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void handleOpenAccounts()}
                className="rounded-3xl border border-primary/30 bg-primary/10 px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary transition hover:bg-primary/20"
              >
                Cuentas Administrador
              </button>
            </div>
          </div>

          <form className="grid gap-4 sm:grid-cols-[1fr_auto]" onSubmit={handleLoad}>
            <input
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Clave administrativa"
              className="rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
            <button
              type="submit"
              className="rounded-3xl bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-[0.22em] text-primary-foreground transition hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? 'Cargando...' : 'Cargar reservas'}
            </button>
          </form>

          {status ? <p className="mt-6 rounded-3xl border border-border bg-secondary/5 px-5 py-4 text-sm text-muted-foreground">{status}</p> : null}

          {loading && !payload ? (
            <div className="mt-6 rounded-3xl border border-border bg-secondary/5 px-5 py-8 text-center text-sm text-muted-foreground">
              Cargando reservas... Esto puede tardar unos segundos.
            </div>
          ) : null}

          {payload ? (
            <>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6 flex-1">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <label htmlFor="dateFilter" className="text-sm font-semibold text-foreground">Filtrar por fecha:</label>
                  </div>
                  <input
                    id="dateFilter"
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="washerFilter" className="text-sm font-semibold text-foreground">Filtrar por lavador:</label>
                </div>
                <select
                  id="washerFilter"
                  value={selectedWasher}
                  onChange={(event) => setSelectedWasher(event.target.value as Washer | 'all')}
                  className="rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                >
                  <option value="all">Todos los lavadores</option>
                  {WASHERS.map((washer) => (
                    <option key={washer} value={washer}>
                      {washer}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-5">
                {[
                  { key: 'active', label: 'Activas', value: filteredSummary.active },
                  { key: 'attended', label: 'Asistieron', value: filteredSummary.attended },
                  { key: 'no-show', label: 'No asistieron', value: filteredSummary.noShow },
                  { key: 'cancelled', label: 'Canceladas', value: filteredSummary.cancelled },
                  { key: 'expired', label: 'Expiradas', value: filteredSummary.expired },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveTab(item.key as TabKey)}
                    className={`rounded-3xl border p-4 text-left transition ${activeTab === item.key ? 'border-primary bg-primary/10' : 'border-border bg-background/80 hover:bg-secondary/10'}`}
                  >
                    <p className="text-xs uppercase tracking-[0.25em] text-primary">{item.label}</p>
                    <p className="mt-2 text-3xl font-semibold text-foreground">{item.value}</p>
                  </button>
                ))}
              </div>

              <div className="mt-8 space-y-6">
                <section>
                  <h2 className="text-2xl font-semibold text-foreground">
                    {activeTab === 'accounts'
                      ? 'Cuentas Admin'
                      : activeTab === 'active'
                        ? 'Reservas activas'
                        : activeTab === 'attended'
                          ? 'Asistieron'
                          : activeTab === 'no-show'
                            ? 'No asistieron'
                            : activeTab === 'cancelled'
                              ? 'Canceladas'
                              : 'Horarios expirados'}
                    {selectedDate && ` - ${formatDateDisplay(selectedDate)}`}
                  </h2>
                  <div className="mt-4 space-y-4">
                    {activeTab === 'accounts' ? (
                      <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-background/80 p-4">
                          <div>
                            <p className="text-sm font-semibold text-foreground">Resumen diario</p>
                            <p className="text-sm text-muted-foreground">Se calcula el 30% para cada empleado y el 70% restante para la empresa.</p>
                          </div>
                          <button
                            type="button"
                            onClick={exportAccountingToExcel}
                            className="rounded-3xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                          >
                            <span className="flex items-center gap-2"><Download className="h-4 w-4" /> Exportar Excel</span>
                          </button>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                          <div className="rounded-3xl border border-border bg-background/80 p-5">
                            <div className="flex items-center gap-2 text-primary"><Coins className="h-4 w-4" /> <span className="text-sm font-semibold">Ingresos del día</span></div>
                            <p className="mt-3 text-2xl font-semibold text-foreground">{formatCurrency(filteredAccountingSummary.reduce((sum, item) => sum + item.grossRevenue, 0))}</p>
                          </div>
                          <div className="rounded-3xl border border-border bg-background/80 p-5">
                            <div className="flex items-center gap-2 text-primary"><Users className="h-4 w-4" /> <span className="text-sm font-semibold">Pago empleados</span></div>
                            <p className="mt-3 text-2xl font-semibold text-foreground">{formatCurrency(filteredAccountingSummary.reduce((sum, item) => sum + item.employeePayment, 0))}</p>
                          </div>
                          <div className="rounded-3xl border border-border bg-background/80 p-5">
                            <div className="flex items-center gap-2 text-primary"><TrendingUp className="h-4 w-4" /> <span className="text-sm font-semibold">Ingreso empresa</span></div>
                            <p className="mt-3 text-2xl font-semibold text-foreground">{formatCurrency(filteredAccountingSummary.reduce((sum, item) => sum + item.companyIncome, 0))}</p>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {filteredAccountingEntries.length ? filteredAccountingEntries.map((entry) => (
                            <article key={entry.id} className="rounded-3xl border border-border bg-background/80 p-5">
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                  <p className="text-sm font-semibold text-foreground">{entry.name}</p>
                                  <p className="text-sm text-muted-foreground">{entry.service} · {entry.washer}</p>
                                </div>
                                <div className="text-sm text-muted-foreground">{entry.date}</div>
                              </div>
                              <div className="mt-4 grid gap-3 md:grid-cols-3">
                                <div className="rounded-2xl bg-secondary/10 p-3">
                                  <p className="text-xs uppercase tracking-[0.25em] text-primary">Precio</p>
                                  <p className="mt-1 font-semibold text-foreground">{formatCurrency(entry.price)}</p>
                                </div>
                                <div className="rounded-2xl bg-secondary/10 p-3">
                                  <p className="text-xs uppercase tracking-[0.25em] text-primary">Pago empleado</p>
                                  <p className="mt-1 font-semibold text-foreground">{formatCurrency(entry.employeeCommission)}</p>
                                </div>
                                <div className="rounded-2xl bg-secondary/10 p-3">
                                  <p className="text-xs uppercase tracking-[0.25em] text-primary">Ingreso empresa</p>
                                  <p className="mt-1 font-semibold text-foreground">{formatCurrency(entry.companyIncome)}</p>
                                </div>
                              </div>
                            </article>
                          )) : <p className="text-sm text-muted-foreground">No hay servicios asistidos para esta fecha.</p>}
                        </div>
                      </div>
                    ) : activeTab === 'expired' ? (
                      visibleExpiredSlots.length ? (
                        visibleExpiredSlots.map(renderExpiredSlotCard)
                      ) : (
                        <p className="text-sm text-muted-foreground">No hay horarios expirados para esta fecha.</p>
                      )
                    ) : (
                      visibleReservations.length ? (
                        visibleReservations.map(renderReservationCard)
                      ) : (
                        <p className="text-sm text-muted-foreground">No hay registros para esta vista.</p>
                      )
                    )}
                  </div>
                </section>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </main>
  )
}
