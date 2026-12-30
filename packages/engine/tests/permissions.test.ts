import { expect, test } from "vitest";
import { saveUser, setUserStatus } from "../src/actions";
import { ROLES } from "../src/config";
import {
  can,
  grantable,
  isCustom,
  locked,
  refuseUserChange,
  toggle,
  type UserInput,
} from "../src/permissions";
import { seed } from "../src/seed";
import type { Db } from "../src/types";

const user = (db: Db, id: string) => db.users.find((u) => u.id === id)!;
const input = (x: Partial<UserInput> = {}): UserInput => ({
  name: "New Person",
  phone: "0800 1",
  email: "new@example.com",
  role: "referral_manager",
  permissions: ["referrals.view"],
  allCompanies: false,
  companyIds: ["paramount"],
  ...x,
});
/** Gives a user the right to manage users, as a super admin would. */
const manager = (db: Db, id: string) => {
  const u = user(db, id);
  return saveUser(db, "U1", {
    ...u,
    permissions: [...u.permissions, "users.manage"],
  });
};

test("two people with the same role can differ", () => {
  const db = seed();
  expect(user(db, "U2").role).toBe(user(db, "U3").role);
  expect(can(user(db, "U2"), "referrals.approve")).toBe(true);
  expect(can(user(db, "U3"), "referrals.approve")).toBe(false);
  expect(isCustom(user(db, "U3"))).toBe(true);
  expect(isCustom(user(db, "U2"))).toBe(false);
});
test("company scope and suspension are enforced", () => {
  const db = seed();
  expect(can(user(db, "U3"), "referrals.view", "paramount")).toBe(true);
  expect(can(user(db, "U3"), "referrals.view", "bfm")).toBe(false);
  expect(can(user(db, "U6"), "referrals.view", "bfm")).toBe(false);
  expect(can(undefined, "referrals.view")).toBe(false);
});
test("turning an action on brings view with it, and view off takes the rest away", () => {
  expect(toggle([], "withdrawals.approve", true)).toEqual([
    "withdrawals.view",
    "withdrawals.approve",
  ]);
  expect(toggle([], "withdrawals.pay", true)).toEqual([
    "withdrawals.view",
    "withdrawals.pay",
  ]);
  expect(
    toggle(ROLES.finance.defaults, "withdrawals.view", false).filter((p) =>
      p.startsWith("withdrawals"),
    ),
  ).toEqual([]);
});
test("nobody can grant what they do not hold", () => {
  const db = manager(seed(), "U3"),
    actor = user(db, "U3");
  expect(refuseUserChange(db, actor, input())).toBeNull();
  expect(
    refuseUserChange(
      db,
      actor,
      input({ permissions: ["withdrawals.view", "withdrawals.pay"] }),
    ),
  ).toMatch(/hold yourself/);
  expect(refuseUserChange(db, actor, input({ companyIds: ["bfm"] }))).toMatch(
    /companies you hold/,
  );
  expect(refuseUserChange(db, actor, input({ allCompanies: true }))).toMatch(
    /companies you hold/,
  );
  expect(refuseUserChange(db, actor, input({ role: "super_admin" }))).toMatch(
    /super admin/,
  );
  expect(locked(actor, [], "withdrawals.pay")).toBe(true);
  expect(grantable(actor, ROLES.finance.defaults)).not.toContain("bank.view");
});
test("nobody can remove what they do not hold, or change themselves", () => {
  const db = manager(seed(), "U2"),
    actor = user(db, "U2"),
    finance = user(db, "U4");
  expect(refuseUserChange(db, actor, { ...finance, permissions: [] })).toMatch(
    /hold yourself/,
  );
  expect(locked(actor, finance.permissions, "withdrawals.view")).toBe(true);
  expect(refuseUserChange(db, actor, { ...actor, permissions: [] })).toMatch(
    /your own/,
  );
  expect(refuseUserChange(db, user(db, "U5"), input())).toMatch(
    /do not have permission/,
  );
});
test("the last super admin is protected", () => {
  let db = saveUser(
    seed(),
    "U1",
    input({ role: "super_admin", allCompanies: true }),
  );
  const second = db.users.at(-1)!;
  db = setUserStatus(db, "U1", second.id, "active");
  db = setUserStatus(db, second.id, "U1", "suspended");
  expect(() => setUserStatus(db, "U1", second.id, "suspended")).toThrow();
  const lone = manager(seed(), "U2");
  expect(() => setUserStatus(lone, "U2", "U1", "suspended")).toThrow(
    /super admin/,
  );
});
test("permission changes are logged with what was added and removed", () => {
  const before = seed(),
    u = user(before, "U5");
  const db = saveUser(before, "U1", {
    ...u,
    permissions: ["referrals.view", "referrals.export"],
  });
  expect(db.audit[0]).toMatchObject({
    actor: "Folake Ade",
    action: "Changed permissions",
    subject: "Zainab Bala",
  });
  expect(db.audit[0].detail).toMatch(
    /Added: export referrals.*Removed: .*see withdrawal requests/,
  );
  expect(user(before, "U5").permissions).not.toContain("referrals.export");
});
