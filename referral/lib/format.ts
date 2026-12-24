const whole = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2 });
/** Amounts are held in kobo as whole numbers. */
export const naira = (kobo: number) => `₦${(kobo % 100 ? exact : whole).format(kobo / 100)}`;
export const nairaShort = (kobo: number) => {
  const n = kobo / 100;
  if (n >= 1e6) return `₦${+(n / 1e6).toFixed(n < 1e7 ? 2 : 1)}m`;
  if (n >= 1e3) return `₦${Math.round(n / 1e3)}k`;
  return `₦${Math.round(n)}`;
};
/** Reads "1,250,000.50" into kobo; null when it is not a positive amount. */
export function toKobo(text: string): number | null {
  const clean = text.replace(/[₦,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const kobo = Math.round(Number(clean) * 100);
  return kobo > 0 && Number.isSafeInteger(kobo) ? kobo : null;
}
const d = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });
const dt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos' });
export const date = (iso: string) => d.format(new Date(iso));
export const dateTime = (iso: string) => dt.format(new Date(iso));
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const maskAccount = (n: string) => `•••••• ${n.slice(-4)}`;

/** CSV text, with cells that a spreadsheet would run as a formula made safe. */
export function csv(rows: (string | number)[][]): string {
  return rows.map((r) => r.map((c) => {
    const s = typeof c === 'string' && /^[=+\-@\t\r]/.test(c) ? `'${c}` : String(c);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(',')).join('\r\n');
}
