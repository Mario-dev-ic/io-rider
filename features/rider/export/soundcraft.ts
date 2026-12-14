import type { InputChannel } from "../model";
import { requireInputCount, sceneLabels } from "./scene-labels";

// The offline JSON has 20 mono strips under i.*. Line inputs use l.* keys.
export const ui24rInputLimit = 20;
export const ui24rLabelLimit = 16;

export function exportUi24rSnapshot(template: string, inputs: readonly InputChannel[]): string {
  requireInputCount(inputs, ui24rInputLimit);
  let snapshot: unknown;
  try {
    snapshot = JSON.parse(template.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("Choose a valid Ui24R offline JSON export.");
  }

  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
    throw new Error("Choose a Ui24R offline JSON export.");
  }

  const settings = snapshot as Record<string, unknown>;
  if (settings.model !== "ui24") throw new Error("This JSON file is not a Ui24R offline export.");

  for (const { number, label } of sceneLabels(inputs, ui24rLabelLimit)) {
    const key = `i.${number - 1}.name`;
    if (typeof settings[key] !== "string") {
      throw new Error(`The base file is missing the name field for channel ${number}.`);
    }
    settings[key] = label;
  }

  return JSON.stringify(settings, null, 2) + "\n";
}
