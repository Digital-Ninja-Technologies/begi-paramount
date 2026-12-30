import { can, REFERRER_TYPE, ROLES } from "@begi-paramount/domain";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  BadgePercent,
  ChartColumn,
  CircleHelp,
  Handshake,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  Settings,
  UserCog,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { env } from "#/env";
import { useStore } from "#/lib/store";

type Item = {
  href: string;
  label: string;
  icon: typeof Send;
  needs?: string[];
  tab?: string;
};

const PORTAL: Item[] = [
  { href: "/portal", label: "Dashboard", icon: LayoutDashboard, tab: "Home" },
  { href: "/portal/refer", label: "Refer a client", icon: Send, tab: "Refer" },
  {
    href: "/portal/referrals",
    label: "My referrals",
    icon: Handshake,
    tab: "Referrals",
  },
  {
    href: "/portal/earnings",
    label: "Earnings",
    icon: Wallet,
    tab: "Earnings",
  },
  { href: "/portal/profile", label: "Profile and bank", icon: UserRound },
  { href: "/portal/help", label: "Help", icon: CircleHelp },
];

const ADMIN: Item[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/admin/referrers",
    label: "Agents and referrers",
    icon: Users,
    needs: ["referrers.view"],
  },
  {
    href: "/admin/referrals",
    label: "Referrals",
    icon: Handshake,
    needs: ["referrals.view"],
  },
  {
    href: "/admin/withdrawals",
    label: "Withdrawals",
    icon: ArrowLeftRight,
    needs: ["withdrawals.view"],
  },
  {
    href: "/admin/rules",
    label: "Commission rules",
    icon: BadgePercent,
    needs: ["rules.view"],
  },
  {
    href: "/admin/reports",
    label: "Reports",
    icon: ChartColumn,
    needs: ["reports.view"],
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: UserCog,
    needs: ["users.manage"],
  },
  {
    href: "/admin/activity",
    label: "Activity log",
    icon: History,
    needs: ["audit.view"],
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: Settings,
    needs: ["settings.manage", "content.view"],
  },
];

/** Lets a reviewer see the portal as each sample person. Hidden when VITE_USE_MOCKS is false. */
export function ReviewBar() {
  const { db, session, signIn, reset } = useStore();
  const navigate = useNavigate();

  if (!env.VITE_USE_MOCKS) return null;

  const pick = (value: string) => {
    if (!value) return;
    const [kind, id] = value.split(":") as ["referrer" | "admin", string];
    signIn({ kind, id });
    void navigate({ to: kind === "admin" ? "/admin" : "/portal" });
  };

  return (
    <div className="review">
      <span>Review version with sample data</span>
      <label>
        <span>View as</span>
        <select
          value={session ? `${session.kind}:${session.id}` : ""}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">Choose a person</option>
          <optgroup label="Agents and referrers">
            {db.referrers.map((r) => (
              <option key={r.id} value={`referrer:${r.id}`}>
                {r.name}, {REFERRER_TYPE[r.type].toLowerCase()}
                {r.status !== "active" ? ` (${r.status})` : ""}
              </option>
            ))}
          </optgroup>
          <optgroup label="Begi team">
            {db.users.map((u) => (
              <option key={u.id} value={`admin:${u.id}`}>
                {u.name}, {ROLES[u.role].label.toLowerCase()}
                {u.status !== "active" ? ` (${u.status})` : ""}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <button type="button" onClick={reset}>
        Reset sample data
      </button>
    </div>
  );
}

export function Shell({
  kind,
  children,
}: {
  kind: "referrer" | "admin";
  children: ReactNode;
}) {
  const { session, me, user, signIn } = useStore();
  const pathname = useLocation({ select: (loc) => loc.pathname });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const signedIn = session?.kind === kind && (kind === "admin" ? !!user : !!me);

  useEffect(() => {
    if (!signedIn) {
      void navigate({
        to: session ? (session.kind === "admin" ? "/admin" : "/portal") : "/",
        replace: true,
      });
    }
  }, [signedIn, session, navigate]);

  useEffect(() => {
    if (pathname) {
      setOpen(false);
    }
  }, [pathname]);

  if (!signedIn) return null;

  const items =
    kind === "admin"
      ? ADMIN.filter((i) => !i.needs || i.needs.some((p) => can(user, p)))
      : PORTAL;
  const home = items[0].href;
  const who =
    kind === "admin" && user
      ? { name: user.name, role: ROLES[user.role].label }
      : { name: me?.name ?? "", role: me ? REFERRER_TYPE[me.type] : "" };

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ReviewBar />
      <div className="shell" data-kind={kind}>
        <aside className="side" data-open={open || undefined}>
          <div className="side-top">
            <Link to={home} className="logo">
              <img
                src={`${import.meta.env.BASE_URL}brand/begi-paramount-logo-white.svg`}
                alt="Begi Paramount, dashboard"
                width="160"
                height="47"
              />
            </Link>
            <button
              type="button"
              className="menu-btn"
              aria-expanded={open}
              aria-controls="side-nav"
              onClick={() => setOpen(!open)}
            >
              {open ? <X aria-hidden /> : <Menu aria-hidden />}
              <span className="sr-only">Menu</span>
            </button>
          </div>
          <div className="side-body" id="side-nav">
            <nav aria-label="Main">
              {items.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  to={href}
                  activeProps={{ "aria-current": "page" as const }}
                  activeOptions={{ exact: href === home }}
                >
                  <Icon size={20} aria-hidden />
                  {label}
                </Link>
              ))}
            </nav>
            <div className="who">
              <div>
                <strong>{who.name}</strong>
                <span>{who.role}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  signIn(null);
                  void navigate({ to: "/", replace: true });
                }}
              >
                <LogOut size={18} aria-hidden />
                Sign out
              </button>
            </div>
          </div>
        </aside>
        <main id="main" tabIndex={-1}>
          {kind === "admin" && user?.status === "suspended" ? (
            <div className="blocked">
              <h1>Your access is suspended</h1>
              <p>Ask a super admin to restore it. Your past work is kept.</p>
            </div>
          ) : (
            children
          )}
        </main>
        {kind === "referrer" && (
          <nav className="tabbar" aria-label="Quick links">
            {PORTAL.filter((i) => i.tab).map(({ href, tab, icon: Icon }) => (
              <Link
                key={href}
                to={href}
                activeProps={{ "aria-current": "page" as const }}
                activeOptions={{ exact: href === home }}
              >
                <Icon size={22} aria-hidden />
                {tab}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </>
  );
}

/** Hides a page from anyone without the permission. The server must refuse the same request. */
export function Need({
  any,
  children,
}: {
  any: string[];
  children: ReactNode;
}) {
  const { user } = useStore();
  if (any.some((p) => can(user, p))) return <>{children}</>;
  return (
    <div className="blocked">
      <h1>You do not have access to this page</h1>
      <p>Ask the person who manages users at Begi if you need it.</p>
      <Link className="btn" to="/admin">
        Go to dashboard
      </Link>
    </div>
  );
}
