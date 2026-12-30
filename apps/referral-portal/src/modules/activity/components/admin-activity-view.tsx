import { dateTime } from "@begi-paramount/domain";
import { useState } from "react";
import { Need } from "#/components/shell";
import { Empty, PageHead, Table, Two } from "#/components/ui";
import { useAdmin } from "#/lib/store";

export function AdminActivityView() {
  return (
    <Need any={["audit.view"]}>
      <Activity />
    </Need>
  );
}

function Activity() {
  const { db } = useAdmin();
  const [q, setQ] = useState("");
  const rows = db.audit.filter((a) =>
    `${a.actor} ${a.action} ${a.subject} ${a.detail ?? ""}`
      .toLowerCase()
      .includes(q.toLowerCase().trim()),
  );

  return (
    <>
      <PageHead
        title="Activity log"
        text="Who changed what, and when. Nobody can edit this list."
      />
      <div className="filters">
        <input
          className="search"
          type="search"
          aria-label="Search"
          placeholder="Search person, action or reference"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <Table
        key={q}
        label="Activity log"
        rows={rows}
        empty={<Empty title="Nothing matches" />}
        cols={[
          {
            head: "What happened",
            cell: (a) => <Two a={<strong>{a.action}</strong>} b={a.detail} />,
          },
          { head: "About", cell: (a) => a.subject },
          { head: "By", cell: (a) => a.actor },
          {
            head: "When",
            cell: (a) => (
              <span style={{ whiteSpace: "nowrap" }}>{dateTime(a.at)}</span>
            ),
          },
        ]}
      />
    </>
  );
}
