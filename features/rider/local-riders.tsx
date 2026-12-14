import { FolderOpen, Plus } from "lucide-react";
import { useId, useRef } from "react";
import { useEditor } from "./store";

export default function LocalRiders({ onSwitch }: { onSwitch: () => void }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const { rider, activeRiderId, savedRiders, createRider, openRider } = useEditor();
  const entries = [{ id: activeRiderId, rider }, ...savedRiders];

  return <>
    <button type="button" className="local-riders-trigger" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}><FolderOpen aria-hidden="true" /> Saved Projects</button>
    <dialog ref={dialog} className="pdf-dialog local-riders-dialog" aria-labelledby={titleId}>
      <header className="pdf-dialog-header">
        <h2 id={titleId}>Saved Projects</h2>
        <p>Changes save automatically in this browser.</p>
      </header>
      <ul className="local-riders-list">
        {entries.map(({ id, rider: entry }) => <li key={id}>
          {id === activeRiderId ? <div className="local-rider-entry" aria-current="true">
            <span><strong>{entry.project}</strong><small>{entry.artist}</small></span><small>Current</small>
          </div> : <button type="button" className="local-rider-entry" onClick={() => {
            dialog.current?.close();
            openRider(id);
            onSwitch();
          }}>
            <span><strong>{entry.project}</strong><small>{entry.artist}</small></span><small>Open</small>
          </button>}
        </li>)}
      </ul>
      <footer className="pdf-dialog-footer">
        <div className="actions">
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
          <button type="button" className="pdf-download" onClick={() => {
            dialog.current?.close();
            createRider();
            onSwitch();
          }}><Plus /> New rider</button>
        </div>
      </footer>
    </dialog>
  </>;
}
