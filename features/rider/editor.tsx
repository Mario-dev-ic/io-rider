"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, Download, Grid2X2, Redo2, Trash2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/app/brand-mark";
import { ThemeToggle } from "@/app/theme-toggle";
import { trackRiderEvent } from "./analytics";
import BacklineEditor from "./backline-editor";
import PdfExportButton from "./export/pdf-export-button";
import MixerExport from "./export/mixer-export";
import InputEditor from "./input-editor";
import InstrumentLibrary from "./instrument-library";
import LocalRiders from "./local-riders";
import { library } from "./library";
import { outputTypes } from "./model";
import OutputEditor from "./output-editor";
import { MAX_INPUTS_PER_ITEM, useEditor } from "./store";

const StagePlot = dynamic(() => import("./stage-plot"), { ssr: false, loading: () => <div className="plot" aria-busy="true" /> });

export default function Editor() {
  const editor = useEditor();
  const { rider, selected, remove, travel } = editor;
  const [view, setView] = useState<"backline" | "stage" | "channels" | "mixer">("stage");
  const [tab, setTab] = useState<"inputs" | "outputs">("inputs");
  const channelsButton = useRef<HTMLButtonElement>(null);
  const exportButton = useRef<HTMLButtonElement>(null);
  const exportPicker = useRef<HTMLDialogElement>(null);
  const pdfTrigger = useRef<HTMLButtonElement>(null);
  const stageLabel = useRef<HTMLInputElement>(null);
  const [height, setHeight] = useState(220);
  const item = selected.length === 1 ? rider.items.find(({ id }) => id === selected[0]) : undefined;
  const inputCount = item ? rider.inputs.filter((input) => input.stageItemId === item.id).length : 0;

  function openView(next: typeof view, entry: "navigation" | "stage_preview" | "export" = "navigation") {
    if (next === view) return;
    setView(next);
    trackRiderEvent("Editor view", { view: next, entry });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.target instanceof HTMLElement) || event.target.closest("input, textarea, select, [contenteditable]")) return;
      if (view === "stage" && (event.key === "Delete" || event.key === "Backspace")) {
        event.preventDefault();
        remove();
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        travel(event.shiftKey ? "redo" : "undo");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [remove, travel, view]);

  return (
    <main className="editor" key={editor.activeRiderId}>
      <header className="top">
        <Link href="/" className="brand" aria-label="i/o home" title="Back to home">
          <BrandMark size={34} />
        </Link>
        <div className="identity">
          <input aria-label="Artist name" key={rider.artist} defaultValue={rider.artist} onBlur={(event) => {
            const artist = event.target.value.trim() || "Untitled artist";
            event.target.value = artist;
            if (artist !== rider.artist) editor.updateRider({ artist });
          }} />
          <span>/</span>
          <input aria-label="Project name" key={rider.project} defaultValue={rider.project} onBlur={(event) => {
            const project = event.target.value.trim() || "Live show";
            event.target.value = project;
            if (project !== rider.project) editor.updateRider({ project });
          }} />
        </div>
        <ThemeToggle />
        <div className="actions">
          <LocalRiders onSwitch={() => { setView("stage"); setTab("inputs"); }} />
          <button title="Undo" aria-label="Undo" disabled={!editor.past.length} onClick={() => travel("undo")}><Undo2 /></button>
          <button title="Redo" aria-label="Redo" disabled={!editor.future.length} onClick={() => travel("redo")}><Redo2 /></button>
          <button type="button" ref={exportButton} className="export mobile-export-toggle"
            aria-haspopup="dialog" onClick={() => {
              exportPicker.current?.showModal();
              trackRiderEvent("Mobile export menu opened", undefined);
            }}><Download /> Export</button>
          <button className="export desktop-export" aria-pressed={view === "mixer"}
            onClick={() => openView("mixer", "export")}><Download /> Export mixer scene</button>
          <PdfExportButton rider={rider} grid={editor.grid} triggerRef={pdfTrigger} onClose={() => {
            if (exportButton.current?.getClientRects().length) exportButton.current.focus();
          }} />
          <dialog ref={exportPicker} className="pdf-dialog" aria-label="Export options">
            <header className="pdf-dialog-header"><h2>Export</h2></header>
            <div className="mobile-export-choices actions">
              <button type="button" onClick={() => {
                exportPicker.current?.close();
                pdfTrigger.current?.click();
              }}>Rider PDF</button>
              <button type="button" onClick={() => {
                exportPicker.current?.close();
                openView("mixer", "export");
              }}>Mixer scene</button>
              <button type="button" onClick={() => exportPicker.current?.close()}>Cancel</button>
            </div>
          </dialog>
        </div>
      </header>

      <nav className="channel-tabs view-tabs" aria-label="Rider views">
        <button aria-pressed={view === "backline"} onClick={() => openView("backline")}>Backline</button>
        <button aria-pressed={view === "stage"} onClick={() => openView("stage")}>Stage plot</button>
        <button ref={channelsButton} aria-pressed={view === "channels"} onClick={() => openView("channels")}>Channels</button>
      </nav>

      {view === "backline" ? <BacklineEditor /> : view === "mixer" ? <MixerExport rider={rider} /> : view === "channels" ? <>
        <nav className="channel-tabs view-tabs" aria-label="Channel list views">
          <button aria-pressed={tab === "inputs"} onClick={() => setTab("inputs")}>Input list <span>{rider.inputs.length}</span></button>
          <button aria-pressed={tab === "outputs"} onClick={() => setTab("outputs")}>Output list <span>{rider.outputs.length}</span></button>
        </nav>
        {tab === "inputs" ? <InputEditor /> : <OutputEditor />}
      </> : <>
      <div className="workspace">
        <InstrumentLibrary />

        <section className="center" aria-label="Stage editor">
          <div className="toolbar">
            <h1 className="sr-only">Stage plot</h1>
            <span className="stage-size">{rider.stage.width} × {rider.stage.depth} m</span>
            <div className="actions">
              <button aria-pressed={editor.grid} onClick={editor.toggleGrid}><Grid2X2 /> Grid</button>
            </div>
          </div>
          <StagePlot onEditItem={() => stageLabel.current?.focus()} />
          <div className="mobile-stage-actions actions">
            <select aria-label="Select stage element" value={item?.id ?? ""}
              onChange={(event) => editor.select(event.currentTarget.value || undefined)}>
              <option value="">{selected.length > 1 ? `${selected.length} elements selected` : "Select an element"}</option>
              {rider.items.map((entry) => <option key={entry.id} value={entry.id}>
                {entry.label || library[entry.instrument].name}
              </option>)}
            </select>
            <button type="button" className="mobile-delete" disabled={!selected.length} onClick={remove}>
              <Trash2 aria-hidden="true" /> Delete
            </button>
          </div>
        </section>

        <aside className="properties">
          <h2>Properties</h2>
          <details className="stage-dimensions">
            <summary>Stage dimensions</summary>
            <div className="dimensions">
              {(["width", "depth"] as const).map((dimension) => <label key={dimension}>{dimension === "width" ? "Width (m)" : "Depth (m)"}
                <input key={rider.stage[dimension]} type="number" min={2} max={40} step={0.5} defaultValue={rider.stage[dimension]} onBlur={(event) => {
                  const value = Number.isFinite(event.target.valueAsNumber) ? Math.min(40, Math.max(2, event.target.valueAsNumber)) : rider.stage[dimension];
                  event.target.value = String(value);
                  if (value !== rider.stage[dimension]) editor.updateRider({ stage: { ...rider.stage, [dimension]: value } });
                }} />
              </label>)}
            </div>
          </details>
          <section className="stage-selection" data-selected={Boolean(item)}>
            <h3>Selection</h3>
            {item ? <>
              <div className="selection-name">{library[item.instrument].name}</div>
              <label>Label<input ref={stageLabel} key={`${item.id}:${item.label}`} defaultValue={item.label} maxLength={60} onBlur={(event) => {
                if (event.target.value !== item.label) editor.updateItem(item.id, { label: event.target.value });
              }} /></label>
              <label className="input-count">Output channels
                <input key={`${item.id}:${inputCount}`} type="number" min={0} max={MAX_INPUTS_PER_ITEM} step={1}
                  defaultValue={inputCount} aria-describedby="input-count-help"
                  onKeyDown={(event) => {
                    if (event.key === "Enter") event.currentTarget.blur();
                  }}
                  onBlur={(event) => {
                    if (event.currentTarget.validity.valid && event.currentTarget.value !== "") {
                      editor.setInputCount(item.id, event.currentTarget.valueAsNumber);
                    } else {
                      event.currentTarget.value = String(inputCount);
                    }
                  }} />
              </label>
              <p id="input-count-help" className="hint">Reducing the count removes this instrument’s last channels from the input list.</p>
              <p className="coordinates">X {item.x.toFixed(2)} m <span>Y {item.y.toFixed(2)} m</span></p>
            </> : <p className="hint">{selected.length ? `${selected.length} elements selected.` : "Select an element on the stage to edit its properties."}</p>}
            {selected.length > 0 && <button className="delete" onClick={remove}><Trash2 /> Delete selection</button>}
          </section>
          <div className="shortcut"><kbd>Shift</kbd> + click to select multiple</div>
        </aside>
      </div>

      <section className="channels" style={{ height }} aria-label="Channel lists">
        <div className="resize" role="separator" aria-label="Resize channel lists" aria-orientation="horizontal"
          aria-valuemin={120} aria-valuemax={360} aria-valuenow={height} tabIndex={0}
          onKeyDown={(event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
            event.preventDefault();
            setHeight((current) => Math.min(360, Math.max(120, current + (event.key === "ArrowUp" ? 16 : -16))));
          }}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const bottom = event.currentTarget.parentElement?.getBoundingClientRect().bottom ?? 0;
            setHeight(Math.min(360, Math.max(120, bottom - event.clientY)));
          }} />
        <div className="channel-tabs">
          <button aria-pressed={tab === "inputs"} onClick={() => setTab("inputs")}>Input list <span>{rider.inputs.length}</span></button>
          <button aria-pressed={tab === "outputs"} onClick={() => setTab("outputs")}>Output list <span>{rider.outputs.length}</span></button>
          <button className="edit-channels" onClick={() => {
            openView("channels", "stage_preview");
            channelsButton.current?.focus();
          }}>
            {tab === "inputs" ? "Edit input list" : "Edit output list"} <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        </div>
        <div className="table-scroll">
          {tab === "inputs" ? <table>
            <thead><tr>{["Ch.", "Source", "Mic / DI", "Stand", "48 V", "Notes"].map((field) => <th key={field}>{field}</th>)}</tr></thead>
            <tbody>{rider.inputs.map((input, index) => <tr key={input.id} className={input.stageItemId && selected.includes(input.stageItemId) ? "linked" : undefined}>
              <td>{String(index + 1).padStart(2, "0")}</td><td>{input.source}</td><td>{input.micDi || "—"}</td><td>{input.stand || "—"}</td><td>{input.phantom ? "On" : "—"}</td><td>{input.notes || "—"}</td>
            </tr>)}</tbody>
          </table> : <table>
            <thead><tr><th>Mix</th><th>Type</th><th>Notes</th></tr></thead>
            <tbody>{rider.outputs.map((output) => <tr key={output.id}><td>{output.name}</td><td>{outputTypes[output.type]}</td><td>{output.notes || "—"}</td></tr>)}</tbody>
          </table>}
          {rider[tab].length === 0 && <p className="hint empty-list">{tab === "inputs" ? "Add an instrument with audio inputs to populate this list." : "No output mixes in this rider."}</p>}
        </div>
      </section>
      </>}
    </main>
  );
}
