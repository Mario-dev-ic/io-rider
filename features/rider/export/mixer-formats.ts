import type { InputChannel } from "../model";
import { exportUi24rSnapshot, ui24rInputLimit, ui24rLabelLimit } from "./soundcraft";
import { exportWingSnapshot, wingInputLimit } from "./wing";
import { createX32Scene, exportX32Scene, x32InputLimit } from "./x32";
import { createXAirScene, exportXAirScene, xAirInputLimit } from "./xair";

interface MixerFormat {
  extension: ".scn" | ".snap" | ".json";
  accept: string;
  inputLimit: number;
  labelLimit: number;
  create?: (inputs: readonly InputChannel[]) => string;
  update: (template: string, inputs: readonly InputChannel[]) => string;
}

const x32: MixerFormat = {
  extension: ".scn", accept: ".scn", inputLimit: x32InputLimit, labelLimit: 12,
  create: createX32Scene, update: exportX32Scene,
};
const xAir: MixerFormat = {
  extension: ".scn", accept: ".scn", inputLimit: xAirInputLimit, labelLimit: 12,
  create: createXAirScene, update: exportXAirScene,
};
const wing: MixerFormat = {
  extension: ".snap", accept: ".snap,.snapshot,.9,.10,.11", inputLimit: wingInputLimit, labelLimit: 16,
  update: exportWingSnapshot,
};

const ui24r: MixerFormat = {
  extension: ".json", accept: ".json", inputLimit: ui24rInputLimit, labelLimit: ui24rLabelLimit,
  update: exportUi24rSnapshot,
};

export const mixers = [
  { id: "x32", name: "Behringer X32", editor: "X32-Edit", format: x32 },
  { id: "m32", name: "Midas M32", editor: "M32-Edit", format: x32 },
  { id: "xr18", name: "Behringer XR18", editor: "X AIR Edit", format: xAir },
  { id: "x18", name: "Behringer X18", editor: "X AIR Edit", format: xAir },
  { id: "mr18", name: "Midas MR18", editor: "M AIR Edit", format: xAir },
  { id: "ui24r", name: "Soundcraft Ui24R", editor: "the Ui24R web interface", format: ui24r },
  { id: "wing", name: "Behringer WING", editor: "WING Edit", format: wing },
] as const;

export function matchesMixerFile(filename: string, extension: MixerFormat["extension"]) {
  if (extension === ".snap") return /\.(?:snap|snapshot(?:\.\d+)?)$/i.test(filename);
  return filename.toLowerCase().endsWith(extension);
}
