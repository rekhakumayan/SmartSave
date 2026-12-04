export function formatCurrency(value: number | string | null | undefined, currency = 'INR'): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return '₹0';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: num % 1 === 0 ? 0 : 2,
    }).format(num);
  } catch {
    return `₹${num.toLocaleString('en-IN')}`;
  }
}
