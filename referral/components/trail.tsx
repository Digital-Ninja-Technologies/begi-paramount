import { REFERRAL_STATUS } from '@/lib/config';
import { dateTime } from '@/lib/format';
import type { Referral } from '@/lib/types';

export function Trail({ r }: { r: Referral }) {
  return (
    <ol className="trail">
      {[...r.events].reverse().map((e, i) => (
        <li key={i} data-tone={REFERRAL_STATUS[e.status].tone}>
          <strong>{REFERRAL_STATUS[e.status].label}</strong>
          <span>{e.note ?? REFERRAL_STATUS[e.status].help}</span><br /><small>{dateTime(e.at)}</small>
        </li>
      ))}
    </ol>
  );
}
