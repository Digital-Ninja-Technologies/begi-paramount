import { ALL_PERMISSIONS, ROLES, SPECIALS } from "./config";
import type { AdminUser, CompanyId, Db } from "./types";

export const isSuper = (u: Pick<AdminUser, "role">) => u.role === "super_admin";

/** The one check used everywhere. A super admin always has full access (PRD 5.5). */
export function can(
  user: AdminUser | undefined,
  permission: string,
  companyId?: CompanyId,
): boolean {
  if (!user || user.status !== "active") return false;
  if (companyId && !inScope(user, companyId)) return false;
  return isSuper(user) || user.permissions.includes(permission);
}
export const inScope = (u: AdminUser, id: CompanyId) =>
  isSuper(u) || u.allCompanies || u.companyIds.includes(id);

const dependents = (permission: string) => {
  const [area, action] = permission.split(".");
  const sameArea =
    action === "view"
      ? ALL_PERMISSIONS.filter(
          (p) => p.startsWith(`${area}.`) && p !== permission,
        )
      : [];
  return [
    ...new Set([
      ...sameArea,
      ...SPECIALS.filter((s) => s.requires === permission).map((s) => s.id),
    ]),
  ];
};
const requirements = (permission: string) => {
  const needs = SPECIALS.find((s) => s.id === permission)?.requires;
  const view = `${permission.split(".")[0]}.view`;
  return [
    ...(needs ? [needs] : []),
    ...(view !== permission && ALL_PERMISSIONS.includes(view) ? [view] : []),
  ];
};

/** Turning any action on also turns on view; turning view off turns off everything that needs it. */
export function toggle(
  list: string[],
  permission: string,
  on: boolean,
): string[] {
  const next = new Set(list);
  if (on) [permission, ...requirements(permission)].forEach((p) => next.add(p));
  else [permission, ...dependents(permission)].forEach((p) => next.delete(p));
  return ALL_PERMISSIONS.filter((p) => next.has(p));
}

/** True when this switch would change a permission the person setting it does not hold. */
export function locked(
  actor: AdminUser,
  list: string[],
  permission: string,
): boolean {
  const after = toggle(list, permission, !list.includes(permission));
  return changes(list, after).some((p) => !can(actor, p));
}
export const changes = (a: string[], b: string[]) => [
  ...a.filter((p) => !b.includes(p)),
  ...b.filter((p) => !a.includes(p)),
];
export const isCustom = (u: Pick<AdminUser, "role" | "permissions">) =>
  !isSuper(u) && changes(u.permissions, ROLES[u.role].defaults).length > 0;

/** Keep only what the person granting access holds themselves. */
export const grantable = (actor: AdminUser, list: string[]) =>
  ALL_PERMISSIONS.filter((p) => list.includes(p) && can(actor, p));

export interface UserInput {
  id?: string;
  name: string;
  phone: string;
  email: string;
  role: AdminUser["role"];
  permissions: string[];
  allCompanies: boolean;
  companyIds: CompanyId[];
}

/** Returns the reason a change is refused, or null when it is allowed. */
export function refuseUserChange(
  db: Db,
  actor: AdminUser,
  input: UserInput,
): string | null {
  if (!can(actor, "users.manage"))
    return "You do not have permission to manage users.";
  const target = input.id ? db.users.find((u) => u.id === input.id) : undefined;
  if (input.id && !target) return "That person no longer exists.";
  if (target?.id === actor.id) return "You cannot change your own permissions.";
  if (
    !isSuper(actor) &&
    (input.role === "super_admin" || (target && isSuper(target)))
  )
    return "Only a super admin can create or edit another super admin.";
  if (
    target &&
    isSuper(target) &&
    input.role !== "super_admin" &&
    activeSupers(db) <= 1 &&
    target.status === "active"
  )
    return "There must be at least one active super admin.";
  if (input.permissions.some((p) => !ALL_PERMISSIONS.includes(p)))
    return "That includes a permission this portal does not have.";
  if (
    changes(target?.permissions ?? [], input.permissions).some(
      (p) => !can(actor, p),
    )
  )
    return "You can only give or remove permissions you hold yourself.";
  if (!isSuper(actor) && !actor.allCompanies) {
    if (input.allCompanies !== (target?.allCompanies ?? false))
      return "You can only give access to companies you hold yourself.";
    if (
      changes(target?.companyIds ?? [], input.companyIds).some(
        (c) => !inScope(actor, c as CompanyId),
      )
    )
      return "You can only give access to companies you hold yourself.";
  }
  return null;
}
export const activeSupers = (db: Db) =>
  db.users.filter((u) => isSuper(u) && u.status === "active").length;
