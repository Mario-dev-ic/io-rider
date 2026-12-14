import { ArrowDown, ArrowUp, GripVertical, Layers, Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import MicDiField from "./mic-di-field";
import { library } from "./library";
import { MAX_INPUTS_PER_ITEM, useEditor } from "./store";
import { useRowDrag } from "./use-row-drag";

const textFields = [
  ["source", "Source"], ["micDi", "Mic / DI"], ["stand", "Stand"], ["notes", "Notes"],
] as const;

export default function InputEditor() {
  const titleId = useId();
  const { rider, addInput, updateInput, moveInput, moveInputGroup, removeInput } = useEditor();
  const { rowProps, handleProps } = useRowDrag(rider.inputs, moveInput, moveInputGroup);
  const counts = new Map<string, number>();
  for (const { stageItemId } of rider.inputs) {
    if (stageItemId) counts.set(stageItemId, (counts.get(stageItemId) ?? 0) + 1);
  }

  return (
    <section className="input-editor" aria-labelledby={titleId}>
      <div className="toolbar">
        <h1 id={titleId}>Input list <span className="hint">· {rider.inputs.length} channels</span></h1>
        <div className="actions"><button onClick={addInput}><Plus /> Add input</button></div>
      </div>
      {rider.inputs.length === 0 ? <p className="empty-list hint">Add an input here or add an instrument from the stage plot.</p> :
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th scope="col">Ch.</th><th scope="col">Stage element</th>
                {textFields.map(([key, label]) => <th key={key} scope="col">{label}</th>)}
                <th scope="col">48 V</th><th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>{rider.inputs.map((input, index) => {
              const number = index + 1;
              const stageItemId = input.stageItemId;
              const groupSize = stageItemId ? counts.get(stageItemId) ?? 0 : 0;
              return <tr key={input.id} {...rowProps(input.id, index)}>
                <td><div className="channel-order">
                  <span className="channel-grip" title="Drag to move this channel"
                    aria-hidden="true" {...handleProps(input.id)}>
                    <GripVertical size={16} />
                  </span>
                  <input key={number} className="channel-position" type="number" min={1} max={rider.inputs.length}
                  aria-label={`Position of channel ${number}`} defaultValue={number}
                  onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                  onBlur={(event) => {
                    if (event.currentTarget.validity.valid && event.currentTarget.value !== "") {
                      moveInput(input.id, event.currentTarget.valueAsNumber - 1);
                    } else {
                      event.currentTarget.value = String(number);
                    }
                  }} />
                  {groupSize > 1 && <span className="channel-grip channel-group-grip"
                    title={`Drag to move all ${groupSize} linked channels`} tabIndex={0}
                    role="group" aria-label={`Move all ${groupSize} linked channels for channel ${number} with the arrow keys`}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                      event.preventDefault();
                      const target = event.key === "ArrowUp"
                        ? rider.inputs.findLastIndex((row, i) => i < index && row.stageItemId !== stageItemId)
                        : rider.inputs.findIndex((row, i) => i > index && row.stageItemId !== stageItemId);
                      if (target >= 0) moveInputGroup(input.id, target);
                    }} {...handleProps(input.id, true)}>
                    <Layers size={15} aria-hidden="true" />
                  </span>}
                </div></td>
                <td><select aria-label={`Stage element for channel ${number}`} value={input.stageItemId ?? ""}
                  onChange={(event) => updateInput(input.id, { stageItemId: event.currentTarget.value || undefined })}>
                  <option value="">Unlinked</option>
                  {rider.items.map((item) => <option key={item.id} value={item.id}
                    disabled={item.id !== input.stageItemId && (counts.get(item.id) ?? 0) >= MAX_INPUTS_PER_ITEM}>
                    {item.label || library[item.instrument].name}
                  </option>)}
                </select></td>
                {textFields.map(([key, label]) => <td key={key}>
                  {key === "micDi" ? <MicDiField key={input.micDi} value={input.micDi}
                    label={`${label} for channel ${number}`} onCommit={(micDi) => updateInput(input.id, { micDi })} /> :
                    <input key={input[key]} aria-label={`${label} for channel ${number}`} defaultValue={input[key]}
                      onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                      onBlur={(event) => updateInput(input.id, { [key]: event.currentTarget.value })} />}
                </td>)}
                <td><input type="checkbox" aria-label={`Phantom power for channel ${number}`} checked={input.phantom}
                  onChange={(event) => updateInput(input.id, { phantom: event.currentTarget.checked })} /></td>
                <td><div className="actions">
                  <button disabled={index === 0} title="Move up" aria-label={`Move channel ${number} up`} onClick={() => moveInput(input.id, index - 1)}><ArrowUp /></button>
                  <button disabled={number === rider.inputs.length} title="Move down" aria-label={`Move channel ${number} down`} onClick={() => moveInput(input.id, index + 1)}><ArrowDown /></button>
                  <button title="Delete input" aria-label={`Delete channel ${number}`} onClick={() => removeInput(input.id)}><Trash2 /></button>
                </div></td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
    </section>
  );
}
