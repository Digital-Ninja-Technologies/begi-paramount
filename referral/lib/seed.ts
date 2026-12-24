/** Invented sample data for reviewing the screens. None of these people, clients or rates are real. */
import { company, ROLES } from './config';
import { allocate, DAY } from './select';
import { partPayment, termsFor } from './actions';
import { date, naira } from './format';
import type { AdminUser, Bank, CompanyId, Db, Referral, ReferralStatus, Referrer, RoleId } from './types';

const N = 100; // naira to kobo

export function seed(now = Date.now()): Db {
  const ago = (days: number, hour = 0) => new Date(now - days * DAY + hour * 36e5).toISOString();
  const bank = (bankName: string, accountNumber: string, accountName: string, days = 120): Bank => ({ bankName, accountNumber, accountName, changedAt: ago(days) });

  const referrers: Referrer[] = [
    { id: 'R1', name: 'Amaka Obi', phone: '0800 000 0101', email: 'amaka.obi@example.com', organisation: 'Obi Trade Links', type: 'agent', status: 'active', code: 'AMAKA10', bank: bank('Sample Bank', '0000004821', 'Amaka Obi'), createdAt: ago(210) },
    { id: 'R2', name: 'Tunde Bello', phone: '0800 000 0102', email: 'tunde.bello@example.com', organisation: 'Bello Procurement Services', type: 'agent', status: 'active', code: 'TUNDE10', bank: bank('Example Bank', '0000007735', 'Tunde Bello'), createdAt: ago(190) },
    { id: 'R3', name: 'Halima Sani', phone: '0800 000 0103', email: 'halima.sani@example.com', type: 'public', status: 'active', code: 'HALIM10', bank: bank('Sample Bank', '0000001290', 'Halima Sani'), createdAt: ago(150) },
    { id: 'R4', name: 'Emeka Nwosu', phone: '0800 000 0104', email: 'emeka.nwosu@example.com', organisation: 'Nwosu Logistics', type: 'agent', status: 'active', code: 'EMEKA10', bank: bank('Example Bank', '0000006604', 'Emeka Nwosu', 1), createdAt: ago(130) },
    { id: 'R5', name: 'Ngozi Eze', phone: '0800 000 0105', email: 'ngozi.eze@example.com', type: 'staff', status: 'active', code: 'NGOZI10', createdAt: ago(95) },
    { id: 'R6', name: 'Yusuf Danjuma', phone: '0800 000 0106', email: 'yusuf.danjuma@example.com', type: 'public', status: 'suspended', code: 'YUSUF10', createdAt: ago(88) },
    { id: 'R7', name: 'Bisi Adeyemi', phone: '0800 000 0107', email: 'bisi.adeyemi@example.com', organisation: 'Adeyemi & Partners', type: 'agent', status: 'pending', code: 'BISIA10', createdAt: ago(1, 3) },
    { id: 'R8', name: 'Chidi Okafor', phone: '0800 000 0108', email: 'chidi.okafor@example.com', type: 'public', status: 'pending', code: 'CHIDI10', createdAt: ago(3, 5) },
  ];

  const user = (id: string, name: string, role: RoleId, companyIds: CompanyId[] | 'all', permissions?: string[], status: AdminUser['status'] = 'active'): AdminUser => ({
    id, name, role, status, phone: `0800 000 02${id.slice(1).padStart(2, '0')}`, email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
    permissions: permissions ?? ROLES[role].defaults, allCompanies: companyIds === 'all', companyIds: companyIds === 'all' ? [] : companyIds, createdAt: ago(200),
  });
  const users: AdminUser[] = [
    user('U1', 'Folake Ade', 'super_admin', 'all'),
    user('U2', 'Ibrahim Musa', 'referral_manager', 'all'),
    user('U3', 'Kemi Lawal', 'referral_manager', ['paramount'], ['referrers.view', 'referrals.view', 'referrals.edit', 'rules.view', 'reports.view']),
    user('U4', 'Daniel Etim', 'finance', 'all'),
    user('U5', 'Zainab Bala', 'company_viewer', ['paramount']),
    user('U6', 'Peter Ojo', 'finance', ['bfm', 'clean'], ROLES.finance.defaults.filter((p) => p !== 'withdrawals.pay'), 'suspended'),
  ];

  const db: Db = {
    referrers, users, referrals: [], earnings: [], withdrawals: [], audit: [], seq: 200,
    rules: [
      { id: 'CR1', companyId: 'paramount', type: 'percentage', value: 200, months: 0, cap: 2_000_000 * N, activeFrom: ago(365) },
      { id: 'CR2', companyId: 'paramount', service: 'Fleet Management & Mobility Solutions', type: 'percentage', value: 300, months: 6, cap: 1_000_000 * N, activeFrom: ago(365) },
      { id: 'CR3', companyId: 'bfm', type: 'percentage', value: 500, months: 0, activeFrom: ago(365) },
      { id: 'CR4', companyId: 'clean', type: 'percentage', value: 400, months: 0, activeFrom: ago(365), activeTo: ago(120) },
      { id: 'CR5', companyId: 'clean', type: 'fixed', value: 50_000 * N, months: 0, activeFrom: ago(120) },
      { id: 'CR6', companyId: 'gavikina', type: 'percentage', value: 300, months: 0, activeFrom: ago(365) },
    ],
    settings: {
      minWithdrawal: 20_000 * N, holdingDays: 14, attributionDays: 90, activeCompanies: ['paramount', 'bfm', 'clean', 'gavikina'],
      terms: 'Sample terms, to be replaced with the terms Begi approves.\n\nRefer only people who have agreed to be contacted. Commission is earned when the client pays their invoice, and becomes available after the holding period. If an invoice is refunded, its commission is reversed.',
      faqs: [
        { q: 'When do I earn commission?', a: 'When the client you referred pays their invoice. If they pay in parts, you earn in parts too: half the invoice paid means half the commission. Winning the contract alone does not create commission.' },
        { q: 'Why is some of my commission pending?', a: 'Commission waits for a short holding period after the client pays, in case of a refund or dispute. After that you can withdraw it.' },
        { q: 'What happens if someone else referred the same client?', a: 'The first valid referral earns the commission. We check every match by hand before deciding.' },
      ],
    },
  };

  // id, referrer, company, service index, client, organisation, days ago sent, days ago last moved, status, value (₦m), invoice (₦m), percent of it paid
  type Row = [number, string, CompanyId, number, string, string, number, number, ReferralStatus, number?, number?, number?];
  const rows: Row[] = [
    [100, 'R2', 'gavikina', 1, 'Tayo Bassey', 'Sample Cold Store', 180, 139, 'paid', undefined, 4.2],
    [101, 'R1', 'paramount', 0, 'Grace Udo', 'Sample Hospital Group', 172, 131, 'paid', 18, 17.5],
    [102, 'R2', 'paramount', 1, 'Musa Garba', 'Example State Agency', 165, 118, 'paid', 42, 40],
    [103, 'R1', 'bfm', 0, 'Sola Martins', 'Placeholder Towers', 150, 112, 'paid', undefined, 4.8],
    [104, 'R3', 'clean', 0, 'Rita James', 'Sample School', 146, 104, 'paid', undefined, 1.9],
    [105, 'R4', 'paramount', 4, 'Uche Ike', 'Example Haulage', 122, 80, 'paid', 24, 22],
    [106, 'R2', 'paramount', 2, 'Anita Cole', 'Placeholder Estates', 118, 74, 'paid', 65, 61],
    [107, 'R1', 'paramount', 3, 'Femi Ajayi', 'Sample Pumps Ltd', 108, 62, 'paid', 30, 28.4],
    [108, 'R3', 'bfm', 1, 'Joy Peters', 'Example Mall', 99, 90, 'lost'],
    [109, 'R1', 'paramount', 4, 'Kola Ishola', 'Sample Courier Co', 92, 41, 'paid', 16, 15.2],
    [110, 'R5', 'clean', 1, 'Mary Dike', 'Placeholder Clinic', 84, 47, 'paid', undefined, 0.9],
    [111, 'R2', 'bfm', 0, 'Segun Alabi', 'Example Plaza', 76, 33, 'paid', undefined, 6.2],
    [112, 'R4', 'paramount', 0, 'Hauwa Idris', 'Sample College', 70, 66, 'not_eligible', 5],
    [113, 'R1', 'clean', 0, 'Ada Nnamdi', 'Example Offices', 61, 26, 'paid', undefined, 2.4],
    [114, 'R3', 'paramount', 0, 'Bode Salami', 'Placeholder Foods', 55, 19, 'paid', 12, 11.6],
    [115, 'R1', 'paramount', 1, 'Linda Osei', 'Sample Water Board', 47, 6, 'paid', 38, 36],
    [116, 'R2', 'paramount', 0, 'Victor Aina', 'Example Farms', 41, 9, 'part_paid', 9.5, 9, 50],
    [117, 'R4', 'paramount', 2, 'Ruth Bako', 'Placeholder Housing', 36, 14, 'quoted', 52],
    [118, 'R1', 'paramount', 2, 'Tobi Falade', 'Sample Logistics Park', 29, 4, 'won', 74],
    [119, 'R5', 'gavikina', 0, 'Nkechi Onu', 'Example House', 26, 8, 'inspection'],
    [120, 'R1', 'bfm', 1, 'Sam Eke', 'Placeholder Court', 21, 3, 'quoted'],
    [121, 'R3', 'clean', 0, 'Ife Cole', 'Sample Suites', 18, 5, 'inspection'],
    [122, 'R2', 'paramount', 4, 'Abdul Kareem', 'Example Transit', 14, 2, 'contacted', 27],
    [123, 'R1', 'paramount', 0, 'Blessing Akpan', 'Sample Laboratories', 9, 2, 'contacted', 14],
    [124, 'R4', 'paramount', 0, 'Bose Akpan', 'Sample Laboratories', 5, 5, 'submitted', 14],
    [125, 'R3', 'bfm', 2, 'Paul Okon', 'Placeholder Lodge', 3, 3, 'submitted'],
    [126, 'R1', 'clean', 1, 'Dayo Olu', 'Example Studios', 1, 1, 'submitted'],
    [127, 'R4', 'gavikina', 1, 'Efe Musa', 'Sample Bakery', 0.5, 0.5, 'submitted'],
  ];
  for (const [n, referrerId, companyId, s, clientName, organisation, sent, moved, status, value, invoice, paid = 100] of rows) {
    const c = company(companyId);
    const end = c.stages.indexOf(status === 'part_paid' ? 'won' : status);
    const path: ReferralStatus[] = end >= 0 ? [...c.stages.slice(0, end + 1), ...(status === 'part_paid' ? [status] : [])] : ['submitted', 'contacted', status];
    const r: Referral = {
      id: `BR-${n}`, referrerId, companyId, service: c.services[s], clientName, organisation, status, source: n % 3 ? 'manual' : 'link',
      phone: `0800 000 1${n}`, email: `${clientName.split(' ')[0].toLowerCase()}@client${n}.example.com`,
      estimatedValue: value && value * 1e6 * N, notes: n % 2 ? 'Asked for a call in the morning.' : '', documents: companyId === 'paramount' && n % 2 ? ['Specification.pdf'] : [], createdAt: ago(sent),
      events: path.map((st, i) => ({ status: st, source: i === 0 ? (n % 3 ? 'referrer' : 'link') : 'company', at: ago(path.length === 1 ? sent : sent - ((sent - moved) * i) / (path.length - 1)) })),
    };
    if (status === 'lost') r.reason = 'The client chose another supplier.';
    if (status === 'not_eligible') r.reason = 'Already a Begi Paramount client.';
    if (r.reason) r.events[r.events.length - 1].note = r.reason;
    if (n === 118) r.commission = { type: 'percentage', value: 150 };
    db.referrals.push(r);
    if (invoice) {
      const invoiceTotal = Math.round(invoice * 1e6) * N, { received, commission } = partPayment(termsFor(db, r)!, invoiceTotal, paid * 100);
      db.earnings.push({ id: `E${n}`, referralId: r.id, referrerId, invoiceId: `INV${n}`, invoiceTotal, percent: paid * 100, received, amount: commission, createdAt: ago(moved), availableAt: ago(moved - 14) });
      r.events[r.events.length - 1].note = `The client paid ${naira(received)} on ${date(ago(moved))}. That makes ${paid}% of the invoice.`;
    }
  }
  db.referrals.find((r) => r.id === 'BR-124')!.flag = 'Same organisation as BR-123, sent four days earlier. The first valid referral wins.';
  db.referrals.find((r) => r.id === 'BR-125')!.flag = 'The client’s phone number matches an existing BFM client.';

  // referrer, amount, days ago requested, status
  const paidOut: [string, number, number, 'paid' | 'requested' | 'approved' | 'rejected'][] = [
    ['R1', 550_000, 90, 'paid'], ['R2', 800_000, 85, 'paid'], ['R3', 76_000, 78, 'paid'], ['R2', 1_220_000, 52, 'paid'],
    ['R1', 600_000, 40, 'paid'], ['R4', 600_000, 38, 'rejected'], ['R3', 230_000, 2, 'requested'], ['R2', 300_000, 4, 'approved'], ['R4', 600_000, 1, 'requested'],
  ];
  paidOut.forEach(([referrerId, amount, days, status], i) => {
    const r = referrers.find((x) => x.id === referrerId)!;
    const lines = allocate(db, referrerId, amount * N, now - days * DAY);
    if (!lines) throw new Error(`Sample withdrawal ${i + 1} is more than was available`);
    db.withdrawals.push({
      id: `WD-${101 + i}`, referrerId, amount: amount * N, bank: { ...r.bank! }, status, lines, requestedAt: ago(days),
      reviewedAt: status === 'requested' ? undefined : ago(days - 1), reviewedBy: status === 'requested' ? undefined : 'Daniel Etim',
      paidAt: status === 'paid' ? ago(days - 2) : undefined, paidReference: status === 'paid' ? `SAMPLE-${7000 + i}` : undefined,
      rejectReason: status === 'rejected' ? 'The account name did not match your profile. Update it and ask again.' : undefined,
    });
  });

  const audit: [number, string, string, string, string?][] = [
    [0.2, 'Daniel Etim', 'Exported withdrawals', 'Withdrawals'],
    [1, 'Emeka Nwosu', 'Changed bank details', 'Emeka Nwosu', 'Example Bank •••••• 6604'],
    [3, 'Daniel Etim', 'Approved a withdrawal', 'WD-108', '₦300,000'],
    [12, 'Folake Ade', 'Changed permissions', 'Kemi Lawal', 'Removed: approve or reject new agents and referrers; clear or reject flagged referrals; export referrals'],
    [20, 'Folake Ade', 'Suspended access', 'Peter Ojo'],
    [37, 'Daniel Etim', 'Rejected a withdrawal', 'WD-106', 'The account name did not match'],
    [44, 'Ibrahim Musa', 'Suspended', 'Yusuf Danjuma', 'Public referrer'],
  ];
  db.audit = audit.map(([days, actor, action, subject, detail], i) => ({ id: `A${i + 1}`, at: ago(days), actor, action, subject, detail }));
  return db;
}
