const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const date = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' })

export const formatCurrency = (value: number) => currency.format(value)

export const formatDate = (iso: string) => date.format(new Date(iso))

export const formatPhone = (value: string) => {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`
  return value
}

export const formatOrderNumber = (n: number) => `#${String(n).padStart(5, '0')}`
