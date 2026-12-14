import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import { backlineSections, getAdditionalNotes, type BacklineSection } from "./model";
import { useEditor } from "./store";

const sections = ["artist", "venue"] as const satisfies readonly BacklineSection[];

export default function BacklineEditor() {
  const titleId = useId();
  const { rider, addBackline, updateBackline, removeBackline, updateRider } = useEditor();

  const notes = getAdditionalNotes(rider);

  return <section className="backline-editor input-editor" aria-labelledby={titleId}>
    <h1 id={titleId} className="sr-only">Backline</h1>
    <section className="technical-contact" aria-labelledby={`${titleId}-contact`}>
      <h2 id={`${titleId}-contact`}>Technical contact</h2>
      <div className="technical-contact-fields">
        {([["name", "Name", "text"], ["email", "Email", "email"], ["phone", "Phone", "tel"]] as const).map(([field, label, type]) => {
          const value = rider.technicalContact?.[field] ?? "";
          return <label key={field}>{label}
            <input key={value} type={type} autoComplete={field === "phone" ? "tel" : field} maxLength={field === "phone" ? 48 : 100} defaultValue={value}
              onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
              onBlur={(event) => {
                const next = event.currentTarget.value.trim();
                event.currentTarget.value = next;
                if (next !== value) updateRider({ technicalContact: { ...useEditor.getState().rider.technicalContact, [field]: next } });
              }} />
          </label>;
        })}
      </div>
    </section>
    {sections.map((section) => {
      const entries = rider.backline?.filter((entry) => entry.section === section) ?? [];
      const sectionId = `${titleId}-${section}`;
      const destination = section === "artist" ? "venue" : "artist";
      const MoveIcon = destination === "venue" ? ArrowDown : ArrowUp;
      return <section key={section} aria-labelledby={sectionId}>
        <div className="toolbar">
          <h2 id={sectionId}>{backlineSections[section]}</h2>
          <div className="actions"><button aria-label={`Add item to ${backlineSections[section]}`}
            onClick={() => addBackline(section)}><Plus /> Add item</button></div>
        </div>
        <div className="table-scroll">
          <table aria-labelledby={sectionId}>
            <thead><tr>{["Qty", "Instrument / equipment", "Specifications", "Actions"].map((label) =>
              <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>{entries.map((entry, index) => {
              const number = index + 1;
              return <tr key={entry.id}>
                <td><input key={entry.quantity} className="channel-position" type="number" min={1} step={1}
                  defaultValue={entry.quantity} aria-label={`Quantity for item ${number}`}
                  onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                  onBlur={(event) => {
                    const quantity = event.currentTarget.valueAsNumber;
                    if (Number.isSafeInteger(quantity) && quantity > 0) updateBackline(entry.id, { quantity });
                    else event.currentTarget.value = String(entry.quantity);
                  }} /></td>
                <td><input key={entry.name} defaultValue={entry.name} placeholder="e.g. Bass amplifier"
                  aria-label={`Equipment name for item ${number}`}
                  onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                  onBlur={(event) => updateBackline(entry.id, { name: event.currentTarget.value.trim() })} /></td>
                <td><textarea key={entry.specifications} defaultValue={entry.specifications} rows={2}
                  placeholder="Make, model, size, accessories, or acceptable alternatives"
                  aria-label={`Specifications for item ${number}`}
                  onBlur={(event) => updateBackline(entry.id, { specifications: event.currentTarget.value.trim() })} /></td>
                <td><div className="actions">
                  <button title={`Move to ${backlineSections[destination]}`}
                    aria-label={`Move item ${number} to ${backlineSections[destination]}`}
                    onClick={() => updateBackline(entry.id, { section: destination })}><MoveIcon /></button>
                  <button title="Delete item" aria-label={`Delete item ${number}`}
                    onClick={() => removeBackline(entry.id)}><Trash2 /></button>
                </div></td>
              </tr>;
            })}
            {!entries.length && <tr><td className="hint" colSpan={4}>No items listed.</td></tr>}
            </tbody>
          </table>
        </div>

      </section>;
    })}
    <details className="backline-extra">
      <summary>{notes ? "Additional notes" : "Add additional notes"}</summary>
      <textarea key={notes} defaultValue={notes} rows={3}
        aria-label="Additional notes"
        onBlur={(event) => {
          const next = event.currentTarget.value.trim();
          event.currentTarget.value = next;
          if (next !== notes) updateRider({ additionalNotes: next });
        }} />
    </details>
  </section>;
}
