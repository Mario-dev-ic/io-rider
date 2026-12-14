import type { InputChannel } from "../model";
import { replaceScnLabels } from "./scene-labels";

export const x32InputLimit = 32;

export function createX32Scene(inputs: readonly InputChannel[]): string {
  // A starter scene sets channel strip configuration and uses a 1:1 input
  // source assignment. Global routing and preamp settings are left to the desk.
  const strips = Array.from({ length: x32InputLimit }, (_, index) => {
    const channel = index + 1;
    return `/ch/${String(channel).padStart(2, "0")}/config "" 1 OFF ${channel}`;
  });
  const template = ['#4.0# "io Starter" "Input labels" %000000000 1', ...strips, ""].join("\n");
  return exportX32Scene(template, inputs);
}

export function exportX32Scene(template: string, inputs: readonly InputChannel[]): string {
  if (!/^\uFEFF?#\d+\.\d+#(?:[ \t]|$)/.test(template)) {
    throw new Error("Choose an X32 or M32 scene exported as a .scn file.");
  }
  return replaceScnLabels(template, inputs, x32InputLimit, /^[ \t]+\d+[ \t]+[A-Z]+[ \t]+\d+[ \t]*$/i);
}
