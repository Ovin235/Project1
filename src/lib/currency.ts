const formatter = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
  minimumFractionDigits: 2
})

export const formatCurrency = (amount: number): string => {
  return formatter.format(amount)
}

export const parseCurrency = (value: string): number => {
  const number = value.replace(/[^0-9.-]+/g, '')
  return parseFloat(number)
}