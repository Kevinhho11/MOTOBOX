'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { CalendarDays, Coins, Download, TrendingUp, Users } from 'lucide-react'
import * as XLSX from 'xlsx'

type AccountingEntry = {
  id: string
  date: string
  name: string
  service: string
  washer: string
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
  accounting: {
    entries: AccountingEntry[]
    dailySummary: AccountingSummary[]
  }
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
}

function getMonthLabel(month: string): string {
  const [year, monthIndex] = month.split('-')
  const date = new Date(Number(year), Number(monthIndex) - 1, 1)
  return date.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
}

export default function AdminAccountsPage() {
  const [adminCode, setAdminCode] = useState('')
  const [payload, setPayload] = useState<AdminPayload | null>(null)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedWasher, setSelectedWasher] = useState('all')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  async function loadData(codeValue: string, showLoading = true) {
    if (showLoading) {
      setLoading(true)
    }

    try {
      const res = await fetch(`/api/reservations?adminCode=${encodeURIComponent(codeValue)}`)
      const data = await res.json()
      if (!res.ok) {
        setStatus('Código administrativo incorrecto o no autorizado.')
        setPayload(null)
        return
      }

      setPayload(data)
      setAdminCode(codeValue)
      setStatus('')
      setLastUpdated(new Date())
    } catch {
      setStatus('No se pudo actualizar la información en tiempo real.')
    } finally {
      if (showLoading) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const codeFromUrl = params.get('adminCode')

    if (codeFromUrl) {
      void loadData(codeFromUrl)
      return
    }

    const requestedCode = window.prompt('Ingresa la contraseña administrativa para ver Cuentas Administrador')
    if (!requestedCode) {
      setStatus('Se requiere la clave administrativa para entrar a Cuentas Administrador.')
      return
    }

    void loadData(requestedCode)
  }, [])

  useEffect(() => {
    if (!adminCode) return

    const interval = window.setInterval(() => {
      void loadData(adminCode, false)
    }, 10000)

    return () => window.clearInterval(interval)
  }, [adminCode])

  const monthOptions = useMemo(() => {
    if (!payload?.accounting.entries.length) {
      return [selectedMonth]
    }

    const months = Array.from(new Set(payload.accounting.entries.map((entry) => entry.date.slice(0, 7))))
    return months.sort((a, b) => b.localeCompare(a))
  }, [payload, selectedMonth])

  const washerOptions = useMemo(() => {
    const defaultWashers = ['Juan Peña', 'Sebastián González', 'Miguel Guerrero']
    if (!payload?.accounting.entries.length) return defaultWashers
    const names = Array.from(new Set([...defaultWashers, ...payload.accounting.entries.map((entry) => entry.washer)]))
    return names.sort((a, b) => a.localeCompare(b))
  }, [payload])

  const filteredEntries = useMemo(() => {
    if (!payload?.accounting.entries.length) return []

    return payload.accounting.entries.filter((entry) => {
      const matchesMonth = entry.date.startsWith(selectedMonth)
      const matchesDate = !selectedDate || entry.date === selectedDate
      const matchesWasher = selectedWasher === 'all' || entry.washer === selectedWasher
      return matchesMonth && matchesDate && matchesWasher
    })
  }, [payload, selectedMonth, selectedDate, selectedWasher])

  const monthlySummary = useMemo(() => {
    const totals = filteredEntries.reduce(
      (acc, entry) => {
        acc.services += 1
        acc.grossRevenue += entry.price
        acc.employeePayment += entry.employeeCommission
        acc.companyIncome += entry.companyIncome
        return acc
      },
      { services: 0, grossRevenue: 0, employeePayment: 0, companyIncome: 0 },
    )

    return totals
  }, [filteredEntries])

  const dailyBreakdown = useMemo(() => {
    const groups = filteredEntries.reduce<Record<string, AccountingEntry[]>>((acc, entry) => {
      const dayKey = entry.date
      acc[dayKey] = acc[dayKey] ? [...acc[dayKey], entry] : [entry]
      return acc
    }, {})

    return Object.entries(groups)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, entries]) => ({
        date,
        services: entries.length,
        grossRevenue: entries.reduce((sum, item) => sum + item.price, 0),
        employeePayment: entries.reduce((sum, item) => sum + item.employeeCommission, 0),
        companyIncome: entries.reduce((sum, item) => sum + item.companyIncome, 0),
      }))
  }, [filteredEntries])

  const washerBreakdown = useMemo(() => {
    const groups = filteredEntries.reduce<Record<string, AccountingEntry[]>>((acc, entry) => {
      acc[entry.washer] = acc[entry.washer] ? [...acc[entry.washer], entry] : [entry]
      return acc
    }, {})

    return Object.entries(groups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([washer, entries]) => ({
        washer,
        services: entries.length,
        grossRevenue: entries.reduce((sum, item) => sum + item.price, 0),
        employeePayment: entries.reduce((sum, item) => sum + item.employeeCommission, 0),
        companyIncome: entries.reduce((sum, item) => sum + item.companyIncome, 0),
      }))
  }, [filteredEntries])

  function exportToExcel() {
    if (!filteredEntries.length) return

    const worksheetData = [
      ['Fecha', 'Nombre', 'Servicio', 'Lavador', 'Precio', 'Pago empleado', 'Ingreso empresa'],
      ...filteredEntries.map((entry) => [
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

    const headerStyle = {
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '1F4E79' } },
      border: {
        top: { style: 'thin', color: { rgb: 'D9EAF7' } },
        right: { style: 'thin', color: { rgb: 'D9EAF7' } },
        bottom: { style: 'thin', color: { rgb: 'D9EAF7' } },
        left: { style: 'thin', color: { rgb: 'D9EAF7' } },
      },
    }

    const bodyStyle = {
      border: {
        top: { style: 'thin', color: { rgb: 'E5E7EB' } },
        right: { style: 'thin', color: { rgb: 'E5E7EB' } },
        bottom: { style: 'thin', color: { rgb: 'E5E7EB' } },
        left: { style: 'thin', color: { rgb: 'E5E7EB' } },
      },
    }

    const currencyStyle = {
      ...bodyStyle,
      numFmt: '$#,##0',
    }

    worksheet['!cols'] = [
      { wch: 14 },
      { wch: 20 },
      { wch: 24 },
      { wch: 18 },
      { wch: 14 },
      { wch: 16 },
      { wch: 18 },
    ]

    const range = XLSX.utils.decode_range(worksheet['!ref'] ?? 'A1:G1')
    for (let row = 1; row <= range.e.r; row += 1) {
      for (let col = 0; col <= range.e.c; col += 1) {
        const address = XLSX.utils.encode_cell({ r: row, c: col })
        if (!worksheet[address]) continue
        worksheet[address].s = row === 1 ? headerStyle : bodyStyle
        if (col >= 4) {
          worksheet[address].s = currencyStyle
        }
      }
    }

    worksheet['!autofilter'] = { ref: `A1:G${range.e.r}` }
    worksheet['!freeze'] = { xSplit: 0, ySplit: 1 }
    XLSX.writeFile(workbook, `cuentas-admin-${selectedMonth}.xlsx`)
  }

  return (
    <main className="min-h-screen bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <section className="rounded-[2rem] border border-border bg-card p-8 shadow-xl shadow-primary/10 sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-primary">Cuentas Administrador</p>
              <h1 className="text-3xl font-heading font-bold uppercase tracking-tight text-foreground sm:text-4xl">
                Reporte en tiempo real de pagos y servicios
              </h1>
              <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                Aquí se reflejan los servicios marcados como asistidos, con resumen por mes, por día y exportación a Excel.
              </p>
            </div>
            <Link
              href="/admin"
              className="rounded-3xl border border-border bg-background/80 px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary"
            >
              Volver al panel
            </Link>
          </div>

          <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-border bg-background/80 p-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
                <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" /> Mes</span>
                <select
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  className="rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                >
                  {monthOptions.map((month) => (
                    <option key={month} value={month}>
                      {getMonthLabel(month)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
                <span>Día</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  className="rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-semibold text-foreground">
                <span>Lavador</span>
                <select
                  value={selectedWasher}
                  onChange={(event) => setSelectedWasher(event.target.value)}
                  className="rounded-3xl border border-border bg-input/80 px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                >
                  <option value="all">Todos los lavadores</option>
                  {washerOptions.map((washer) => (
                    <option key={washer} value={washer}>
                      {washer}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void loadData(adminCode)}
                className="rounded-3xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                disabled={!adminCode || loading}
              >
                {loading ? 'Actualizando...' : 'Actualizar ahora'}
              </button>
              <button
                type="button"
                onClick={exportToExcel}
                className="rounded-3xl border border-border px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-secondary"
                disabled={!filteredEntries.length}
              >
                <span className="flex items-center gap-2"><Download className="h-4 w-4" /> Excel</span>
              </button>
            </div>
          </div>

          {status ? <p className="mt-6 rounded-3xl border border-border bg-secondary/5 px-5 py-4 text-sm text-muted-foreground">{status}</p> : null}

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <div className="rounded-3xl border border-border bg-background/80 p-5">
              <div className="flex items-center gap-2 text-primary"><Coins className="h-4 w-4" /> <span className="text-sm font-semibold">Ingresos del mes</span></div>
              <p className="mt-3 text-2xl font-semibold text-foreground">{formatCurrency(monthlySummary.grossRevenue)}</p>
            </div>
            <div className="rounded-3xl border border-border bg-background/80 p-5">
              <div className="flex items-center gap-2 text-primary"><Users className="h-4 w-4" /> <span className="text-sm font-semibold">Pago empleados</span></div>
              <p className="mt-3 text-2xl font-semibold text-foreground">{formatCurrency(monthlySummary.employeePayment)}</p>
            </div>
            <div className="rounded-3xl border border-border bg-background/80 p-5">
              <div className="flex items-center gap-2 text-primary"><TrendingUp className="h-4 w-4" /> <span className="text-sm font-semibold">Ingreso empresa</span></div>
              <p className="mt-3 text-2xl font-semibold text-foreground">{formatCurrency(monthlySummary.companyIncome)}</p>
            </div>
            <div className="rounded-3xl border border-border bg-background/80 p-5">
              <div className="flex items-center gap-2 text-primary"><CalendarDays className="h-4 w-4" /> <span className="text-sm font-semibold">Servicios</span></div>
              <p className="mt-3 text-2xl font-semibold text-foreground">{monthlySummary.services}</p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between text-sm text-muted-foreground">
            <span>Actualización automática cada 10 segundos.</span>
            {lastUpdated ? <span>Última actualización: {lastUpdated.toLocaleTimeString('es-CO')}</span> : null}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {washerBreakdown.length ? washerBreakdown.map((item) => (
              <div key={item.washer} className="rounded-3xl border border-border bg-background/80 p-5">
                <p className="text-sm font-semibold text-foreground">{item.washer}</p>
                <p className="mt-2 text-sm text-muted-foreground">{item.services} servicios</p>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between"><span>Ingresos</span><span className="font-semibold text-foreground">{formatCurrency(item.grossRevenue)}</span></div>
                  <div className="flex items-center justify-between"><span>Pago empleado</span><span className="font-semibold text-foreground">{formatCurrency(item.employeePayment)}</span></div>
                  <div className="flex items-center justify-between"><span>Ingreso empresa</span><span className="font-semibold text-foreground">{formatCurrency(item.companyIncome)}</span></div>
                </div>
              </div>
            )) : <p className="rounded-3xl border border-border bg-background/80 p-6 text-sm text-muted-foreground">No hay datos por lavador para este filtro.</p>}
          </div>

          <div className="mt-8 space-y-4">
            {dailyBreakdown.length ? dailyBreakdown.map((day) => (
              <article key={day.date} className="rounded-3xl border border-border bg-background/80 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-lg font-semibold text-foreground">{day.date}</p>
                    <p className="text-sm text-muted-foreground">{day.services} servicios atendidos</p>
                  </div>
                  <div className="text-sm text-muted-foreground">{formatCurrency(day.grossRevenue)}</div>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <div className="rounded-2xl bg-secondary/10 p-3">
                    <p className="text-xs uppercase tracking-[0.25em] text-primary">Ingresos</p>
                    <p className="mt-1 font-semibold text-foreground">{formatCurrency(day.grossRevenue)}</p>
                  </div>
                  <div className="rounded-2xl bg-secondary/10 p-3">
                    <p className="text-xs uppercase tracking-[0.25em] text-primary">Pago empleados</p>
                    <p className="mt-1 font-semibold text-foreground">{formatCurrency(day.employeePayment)}</p>
                  </div>
                  <div className="rounded-2xl bg-secondary/10 p-3">
                    <p className="text-xs uppercase tracking-[0.25em] text-primary">Ingreso empresa</p>
                    <p className="mt-1 font-semibold text-foreground">{formatCurrency(day.companyIncome)}</p>
                  </div>
                </div>
              </article>
            )) : <p className="rounded-3xl border border-border bg-background/80 p-6 text-sm text-muted-foreground">No hay servicios asistidos para este mes.</p>}
          </div>
        </section>
      </div>
    </main>
  )
}
