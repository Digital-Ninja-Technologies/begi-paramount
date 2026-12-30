import { COMPANIES } from "@begi-paramount/domain";
import { Link } from "@tanstack/react-router";
import { Copy, Share2 } from "lucide-react";
import { useMe } from "#/lib/store";

export function ShareLinks() {
  const { db, me, notify } = useMe();
  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      notify("Link copied.");
    } catch {
      notify(
        "Your browser blocked copying. Press and hold the link to copy it.",
        true,
      );
    }
  };
  const open = COMPANIES.filter((c) =>
    db.settings.activeCompanies.includes(c.id),
  );
  const formOnly = open.filter((c) => !c.site);

  return (
    <>
      <ul className="links">
        {open
          .filter((c) => c.site)
          .map((c) => {
            const url = `${c.site}/?ref=${me.code}`;
            const text = encodeURIComponent(
              `I recommend ${c.name}. You can reach them here: ${url}`,
            );
            return (
              <li key={c.id}>
                <div>
                  <strong>{c.name}</strong>
                  <code>{url.replace("https://", "")}</code>
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="btn line"
                    onClick={() => void copy(url)}
                  >
                    <Copy size={18} aria-hidden />
                    Copy
                    <span className="sr-only"> {c.short} link</span>
                  </button>
                  <a
                    className="btn line"
                    href={`https://wa.me/?text=${text}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Share2 size={18} aria-hidden />
                    WhatsApp
                    <span className="sr-only">, share {c.short} link</span>
                  </a>
                </div>
              </li>
            );
          })}
      </ul>
      {formOnly.length > 0 && (
        <p style={{ marginTop: "1rem" }}>
          {formOnly.map((c) => c.name).join(" and ")} has no link. To send a
          client there, use <Link to="/portal/refer">the referral form</Link>.
        </p>
      )}
    </>
  );
}
