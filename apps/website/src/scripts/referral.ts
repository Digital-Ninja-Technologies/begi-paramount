// Referral attribution (PRD §14.7): read ?ref=CODE, keep it for 90 days,
// and send it with every enquiry form on the site.
const KEY = 'begi_paramount_ref';
const DAYS = 90;

export function captureRef() {
  try {
    const code = new URLSearchParams(location.search).get('ref');
    if (code && /^[A-Za-z0-9_-]{2,40}$/.test(code)) {
      localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }));
    }
  } catch { /* storage blocked: attribution is best-effort */ }
}

export function currentRef(): string {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return '';
    const { code, at } = JSON.parse(raw);
    if (Date.now() - at > DAYS * 864e5) { localStorage.removeItem(KEY); return ''; }
    return code ?? '';
  } catch { return ''; }
}
