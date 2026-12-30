import type { ReferrerStatus } from "@begi-paramount/domain";
import { Pill } from "#/components/ui";

export function ReferrerPill({ status }: { status: ReferrerStatus }) {
  const map = {
    pending: ["Waiting for approval", "warn"],
    active: ["Active", "good"],
    suspended: ["Suspended", "bad"],
    rejected: ["Rejected", "bad"],
  } as const;
  return <Pill tone={map[status][1]}>{map[status][0]}</Pill>;
}
