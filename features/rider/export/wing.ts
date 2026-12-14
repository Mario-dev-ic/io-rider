import type { InputChannel } from "../model";
import { requireInputCount, sceneLabels } from "./scene-labels";

export const wingInputLimit = 40;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function exportWingSnapshot(template: string, inputs: readonly InputChannel[]): string {
  requireInputCount(inputs, wingInputLimit);
  let snapshot: unknown;
  try {
    snapshot = JSON.parse(template.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("Choose a WING snapshot containing valid JSON.");
  }

  if (!isRecord(snapshot) || typeof snapshot.type !== "string" ||
    !/^snapshot(?:\.\d+)?$/.test(snapshot.type) ||
    !isRecord(snapshot.ae_data) || !isRecord(snapshot.ae_data.ch)) {
    throw new Error("Choose a full WING snapshot with channel configuration.");
  }

  for (const { number, label } of sceneLabels(inputs, 16)) {
    const strip = snapshot.ae_data.ch[String(number)];
    if (!isRecord(strip) || typeof strip.name !== "string") {
      throw new Error(`The base snapshot is missing a name field for channel ${number}.`);
    }
    strip.name = label;
  }

  return JSON.stringify(snapshot, null, 2) + "\n";
}
