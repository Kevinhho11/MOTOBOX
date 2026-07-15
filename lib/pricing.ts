export const SERVICE_PRICES: Record<string, number> = {
  'Lavado Básico': 30000,
  'Lavado Premium': 50000,
  'Desengrase': 70000,
  'Lavado Express': 25000,
  'Lavado de carrocería': 45000,
}

export function getServicePrice(service: string | null | undefined): number {
  const normalized = (service ?? '').trim()
  return SERVICE_PRICES[normalized] ?? 30000
}

export function getEmployeeCommission(price: number | null | undefined): number {
  const numericPrice = Number(price ?? 0)
  return Math.round(numericPrice * 0.3)
}

export function getCompanyIncome(price: number | null | undefined): number {
  const numericPrice = Number(price ?? 0)
  return Math.round(numericPrice * 0.7)
}
