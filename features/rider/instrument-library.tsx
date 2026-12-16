import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { bandRiderExamplePath } from "@/app/site-metadata";
import { trackRiderEvent } from "./analytics";
import { useState } from "react";
import { instrumentGroups, instruments, library } from "./library";
import { useEditor } from "./store";

export default function InstrumentLibrary() {
  const [query, setQuery] = useState("");
  const add = useEditor((state) => state.add);
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const searching = terms.length > 0;
  const filtered = instruments.filter((id) => {
    const { name, group, keywords } = library[id];
    const searchText = `${name} ${group} ${keywords ?? ""}`.toLowerCase();
    return terms.every((term) => searchText.includes(term));
  });

  return <aside className="library">
    <h2>Instrument library</h2>
    <label className="search"><Search size={15} />
      <input type="search" aria-label="Search instruments" placeholder="Search instruments…"
        value={query} onChange={(event) => setQuery(event.target.value)} />
    </label>
    {!filtered.length && <p className="hint library-empty">No instruments found.</p>}
    <div key={searching ? "search" : "browse"} className="library-groups">
      {instrumentGroups.map((group) => {
        const entries = filtered.filter((id) => library[id].group === group);
        if (!entries.length) return null;
        return <details key={group} open={searching || group === "Drums & Percussion"}>
          <summary><ChevronRight size={14} aria-hidden="true" />{group}</summary>
          {entries.map((id) => <button key={id} className="instrument" onClick={() => {
            add(id);
            trackRiderEvent("Stage item added", { instrument: id });
          }}>
            <span className="symbol"><svg viewBox="0 0 64 64" aria-hidden="true">
              {library[id].paths.map((path) => <path key={path} d={path} />)}
            </svg></span>
            {library[id].name}
          </button>)}
        </details>;
      })}
    </div>
    <Link href={bandRiderExamplePath} className="rider-example-link">View rider example</Link>
  </aside>;
}
