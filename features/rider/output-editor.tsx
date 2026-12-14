import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import { outputTypes, type OutputMix } from "./model";
import { useEditor } from "./store";
import { useRowDrag } from "./use-row-drag";

const typeOptions = Object.keys(outputTypes) as OutputMix["type"][];

export default function OutputEditor() {
  const titleId = useId();
  const { rider: { outputs }, addOutput, updateOutput, moveOutput, removeOutput } = useEditor();
  const { rowProps, handleProps } = useRowDrag(outputs, moveOutput);

  return (
    <section className="input-editor" aria-labelledby={titleId}>
      <div className="toolbar">
        <h1 id={titleId}>Output list <span className="hint">· {outputs.length} {outputs.length === 1 ? "mix" : "mixes"}</span></h1>
        <div className="actions"><button onClick={addOutput}><Plus /> Add output</button></div>
      </div>
      {!outputs.length ? <p className="empty-list hint">Add an output mix for a wedge, IEM, sidefill, or custom feed.</p> :
        <div className="table-scroll">
          <table>
            <thead><tr>{["No.", "Mix name", "Type", "Notes", "Actions"].map((label) =>
              <th key={label} scope="col">{label}</th>)}</tr></thead>
            <tbody>{outputs.map((output, index) => {
              const number = index + 1;
              return <tr key={output.id} {...rowProps(output.id, index)}>
                <td><div className="channel-order">
                  <span className="channel-grip" title="Drag to reorder" aria-hidden="true" {...handleProps(output.id)}>
                    <GripVertical size={16} />
                  </span>
                  {String(number).padStart(2, "0")}
                </div></td>
                <td><input key={output.name} defaultValue={output.name} aria-label={`Name of mix ${number}`}
                  onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                  onBlur={(event) => updateOutput(output.id, { name: event.currentTarget.value })} /></td>
                <td><select value={output.type} aria-label={`Type of mix ${number}`}
                  onChange={(event) => updateOutput(output.id, { type: event.currentTarget.value as OutputMix["type"] })}>
                  {typeOptions.map((type) => <option key={type} value={type}>{outputTypes[type]}</option>)}
                </select></td>
                <td><input key={output.notes} defaultValue={output.notes} aria-label={`Notes for mix ${number}`}
                  onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                  onBlur={(event) => updateOutput(output.id, { notes: event.currentTarget.value })} /></td>
                <td><div className="actions">
                  <button disabled={index === 0} title="Move up" aria-label={`Move mix ${number} up`} onClick={() => moveOutput(output.id, index - 1)}><ArrowUp /></button>
                  <button disabled={number === outputs.length} title="Move down" aria-label={`Move mix ${number} down`} onClick={() => moveOutput(output.id, index + 1)}><ArrowDown /></button>
                  <button title="Delete output" aria-label={`Delete mix ${number}`} onClick={() => removeOutput(output.id)}><Trash2 /></button>
                </div></td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
    </section>
  );
}
