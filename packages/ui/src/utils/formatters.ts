// Moneda dominicana
export function formatDOP(amount: number): string {
  return new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency: 'DOP',
    minimumFractionDigits: 2,
  }).format(amount);
}

// Fecha legible en español dominicano
export function formatDate(date: string | Date, style: 'short' | 'long' = 'short'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (style === 'long') {
    return d.toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  return d.toLocaleDateString('es-DO', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Tiempo relativo: "hace 2 min", "hace 3 horas"
export function formatRelative(date: string | Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'ahora mismo';
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs} hora${hrs > 1 ? 's' : ''}`;
  return `hace ${Math.floor(hrs / 24)} días`;
}

// SLA: tiempo restante con color
export function getSlaStatus(deadline: string): {
  label: string;
  color: 'green' | 'amber' | 'red';
  blink: boolean;
} {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff < 0) return { label: 'Vencido', color: 'red', blink: true };
  const mins = diff / 60_000;
  if (mins < 60) return { label: `${Math.floor(mins)}min`, color: 'red', blink: false };
  const hrs = diff / 3_600_000;
  if (hrs < 4) return { label: `${hrs.toFixed(1)}h`, color: 'amber', blink: false };
  return { label: `${Math.floor(hrs)}h`, color: 'green', blink: false };
}

// Teléfono dominicano formateado
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  return phone;
}
