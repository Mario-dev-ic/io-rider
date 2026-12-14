import { ArrowDown, ArrowUp, Download, GripVertical } from "lucide-react";
import { useId, useRef, useState, type Ref } from "react";
import { trackRiderEvent } from "../analytics";
import type { Rider } from "../model";
import { useRowDrag } from "../use-row-drag";
import { pdfSections } from "./pdf-sections";

export default function PdfExportButton({ rider, grid, triggerRef, onClose }: { rider: Rider; grid: boolean; triggerRef?: Ref<HTMLButtonElement>; onClose?: () => void }) {
  const titleId = useId();
  const helpId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [sections, setSections] = useState(() => pdfSections.map((section) => ({ ...section, included: true })));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const selected = sections.filter(({ included }) => included);
  const { rowProps, handleProps } = useRowDrag(sections, move);

  function move(id: string, target: number) {
    if (busy) return;
    setSections((current) => {
      const index = current.findIndex((section) => section.id === id);
      if (index < 0 || target < 0 || target >= current.length || target === index) return current;
      const next = [...current];
      const [section] = next.splice(index, 1);
      next.splice(target, 0, section);
      return next;
    });
  }

  async function download() {
    if (busy || !selected.length) return;
    trackRiderEvent("PDF export", { step: "requested", sections: selected.length });
    setBusy(true);
    setFailed(false);
    try {
      const { createRiderPdf } = await import("./rider-pdf");
      const blob = await createRiderPdf(rider, grid, selected.map(({ id }) => id));
      const url = URL.createObjectURL(blob);
      const name = `${rider.artist}-${rider.project}`.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
      const link = document.createElement("a");
      link.href = url;
      link.download = `${name || "rider"}-technical-rider.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      trackRiderEvent("PDF export", { step: "download_started", sections: selected.length });
      dialog.current?.close();
    } catch {
      setFailed(true);
      trackRiderEvent("PDF export", { step: "failed", sections: selected.length });
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button ref={triggerRef} className="export desktop-export" aria-haspopup="dialog" onClick={() => {
      setFailed(false);
      dialog.current?.showModal();
      trackRiderEvent("PDF export", { step: "opened" });
    }}><Download /> Export PDF</button>
    <dialog ref={dialog} className="pdf-dialog" aria-labelledby={titleId} aria-describedby={helpId} onClose={onClose}
      onCancel={(event) => {
        if (busy) event.preventDefault();
        else trackRiderEvent("PDF export", { step: "cancelled" });
      }}>
      <header className="pdf-dialog-header">
        <h2 id={titleId}>Export PDF</h2>
        <p id={helpId}>Select the sections to include. Drag the handles or use the arrows to set their order.</p>
      </header>
      <ol className="pdf-section-list">
        {sections.map(({ id, title, description, included }, index) => <li key={id} data-included={included}
          {...(busy ? {} : rowProps(id, index))}>
          <span className="channel-grip" title={`Drag to move ${title}`} aria-hidden="true"
            {...(busy ? {} : handleProps(id))}><GripVertical size={16} /></span>
          <label>
            <input type="checkbox" checked={included} disabled={busy}
              onChange={(event) => {
                const checked = event.currentTarget.checked;
                setSections((current) => current.map((section) => section.id === id ? { ...section, included: checked } : section));
              }} />
            <span><strong>{title}</strong><small>{description}</small></span>
          </label>
          <div className="actions">
            <button type="button" disabled={busy || index === 0} onClick={() => move(id, index - 1)} aria-label={`Move ${title} up`} title="Move up"><ArrowUp /></button>
            <button type="button" disabled={busy || index === sections.length - 1} onClick={() => move(id, index + 1)} aria-label={`Move ${title} down`} title="Move down"><ArrowDown /></button>
          </div>
        </li>)}
      </ol>
      <footer className="pdf-dialog-footer">
        <p role="status">{selected.length ? `${selected.length} of ${sections.length} sections selected` : "Select at least one section."}</p>
        <div className="actions">
          <button type="button" disabled={busy} onClick={() => {
            trackRiderEvent("PDF export", { step: "cancelled" });
            dialog.current?.close();
          }}>Cancel</button>
          <button type="button" className="pdf-download" disabled={busy || !selected.length} onClick={download}>
            <Download /> {busy ? "Preparing…" : "Download PDF"}
          </button>
        </div>
        {failed && <p className="pdf-error" role="alert">PDF export failed. Try again.</p>}
      </footer>
    </dialog>
  </>;
}
