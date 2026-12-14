import type { InputChannel } from "../model";
import { replaceScnLabels } from "./scene-labels";

// The stereo Aux strip is separate from the 16 mono channel strips.
export const xAirInputLimit = 16;

export function createXAirScene(inputs: readonly InputChannel[]): string {
  const strips = Array.from({ length: xAirInputLimit }, (_, index) => {
    const channel = String(index + 1).padStart(2, "0");
    return `/ch/${channel}/config "" 1 In${channel} U${channel}`;
  });
  return exportXAirScene([...strips, ""].join("\n"), inputs);
}

export function exportXAirScene(template: string, inputs: readonly InputChannel[]): string {
  return replaceScnLabels(template, inputs, xAirInputLimit,
    /^[ \t]+\d+[ \t]+(?:In\d{2}|Off)[ \t]+(?:U\d{2}|Off)[ \t]*$/i);
}
