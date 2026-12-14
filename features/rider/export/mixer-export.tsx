import { Download } from "lucide-react";
import { useState } from "react";
import { trackRiderEvent } from "../analytics";
import type { Rider } from "../model";
import { matchesMixerFile, mixers } from "./mixer-formats";
import { sceneLabels } from "./scene-labels";

async function readBaseScene(file: File, extension: Parameters<typeof matchesMixerFile>[1]) {
  if (!matchesMixerFile(file.name, extension)) throw new Error(`Choose a ${extension} mixer file.`);
  if (file.size > 2_000_000) throw new Error("Choose a base scene smaller than 2 MB.");
  const bytes = await file.arrayBuffer();
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
}

export default function MixerExport({ rider }: { rider: Rider }) {
  const [mixerId, setMixerId] = useState("x32");
  const [file, setFile] = useState<File>();
  const [useExisting, setUseExisting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const mixer = mixers.find(({ id }) => id === mixerId) ?? mixers[0];
  const { format, editor } = mixer;
  const fromExisting = useExisting || !format.create;
  const labels = sceneLabels(rider.inputs, format.labelLimit);
  const invalidCount = !labels.length || labels.length > format.inputLimit;
  const cannotDownload = invalidCount || busy || (fromExisting && !file);

  async function download() {
    if (cannotDownload) return;
    trackRiderEvent("Mixer export", { step: "requested", mixer: mixer.id });
    let failureStep: "base_file_failed" | "format_failed" | "failed" = "base_file_failed";
    setBusy(true);
    setError("");
    setDownloaded(false);
    try {
      const template = fromExisting && file ? await readBaseScene(file, format.extension) : undefined;
      failureStep = "format_failed";
      const scene = template === undefined ? format.create?.(rider.inputs) : format.update(template, rider.inputs);
      if (!scene) throw new Error("Choose a base mixer file.");
      failureStep = "failed";
      const blob = new Blob([scene], { type: "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const stem = `${rider.artist}-${rider.project}`.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
      link.href = url;
      link.download = `${stem || "rider"}-${mixer.id}${format.extension}`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloaded(true);
      trackRiderEvent("Mixer export", { step: "download_started", mixer: mixer.id });
    } catch (failure) {
      trackRiderEvent("Mixer export", { step: failureStep, mixer: mixer.id });
      setError(failure instanceof TypeError ? "The base scene could not be read as UTF-8." :
        failure instanceof Error ? failure.message : "The scene could not be exported.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="mixer-export" aria-labelledby="mixer-export-title">
    <div className="toolbar">
      <h1 id="mixer-export-title">Export mixer scene</h1>
      <div className="actions">
        <button className="export" disabled={cannotDownload} onClick={download}>
          <Download /> {busy ? "Preparing…" : `Download ${format.extension}`}
        </button>
      </div>
    </div>
    <div className="mixer-settings">
      <label>Mixer
        <select value={mixerId} disabled={busy} onChange={(event) => {
          setMixerId(event.currentTarget.value);
          setFile(undefined);
          setError("");
          setDownloaded(false);
        }}>
          {mixers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      {format.create && <label>Starting point
        <select value={useExisting ? "existing" : "new"} disabled={busy} onChange={(event) => {
          setUseExisting(event.currentTarget.value === "existing");
          setFile(undefined);
          setError("");
          setDownloaded(false);
        }}>
          <option value="new">Create a new scene</option>
          <option value="existing">Use an existing scene</option>
        </select>
      </label>}
      {fromExisting && <label>Base {format.extension === ".scn" ? "scene" : "snapshot"} ({format.extension})
        <input key={mixer.id} type="file" accept={format.accept} disabled={busy} onChange={(event) => {
          setFile(event.currentTarget.files?.[0]);
          setError("");
          setDownloaded(false);
        }} />
      </label>}
      <p className="hint">{fromExisting
        ? `Choose a file saved in ${editor}. i/o keeps its settings and replaces channel strip names in channel-list order.`
        : `Open the starter scene offline in ${editor}. It sets channel names and 1:1 input sources. Configure routing, gain, and phantom power in the mixer editor.`}
        {format.extension === ".snap" && " Channels linked to their source names may still display the source label."}
        {format.extension === ".json" && " Use Offline JSON File Import/Export in the Shows tab."}</p>
      {invalidCount && <p role="status">Add between 1 and {format.inputLimit} inputs to export this mixer scene.</p>}
      {error && <p role="alert">{error}</p>}
      {downloaded && <p role="status">Download started. Open the file offline in {editor} to check the channel names.</p>}
    </div>
    <div className="table-scroll">
      <table>
        <caption>Channel name preview · {labels.length} / {format.inputLimit} inputs</caption>
        <thead><tr><th scope="col">Ch.</th><th scope="col">Rider source</th><th scope="col">Mixer label</th></tr></thead>
        <tbody>{labels.map(({ number, source, label }) => <tr key={number}>
          <td>{String(number).padStart(2, "0")}</td><td>{source}</td><td>{number <= format.inputLimit ? label : "Outside mixer capacity"}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}
