export type Instrument =
  | "drums" | "guitar" | "acoustic-guitar" | "classical-guitar" | "bass"
  | "violin" | "viola" | "cello" | "double-bass"
  | "flute" | "clarinet" | "oboe" | "alto-sax" | "tenor-sax"
  | "trumpet" | "trombone" | "french-horn" | "tuba"
  | "amp" | "keys" | "mic" | "wedge" | "di"
  | "backing-tracks" | "playback-laptop" | "in-ear-monitor";

export interface StageItem {
  id: string;
  instrument: Instrument;
  label: string;
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

export interface InputChannel {
  id: string;
  stageItemId?: StageItem["id"];
  source: string;
  micDi: string;
  stand: string;
  phantom: boolean;
  notes: string;
}

export const outputTypes = {
  wedge: "Monitor wedge",
  "iem-mono": "IEM mono",
  "iem-stereo": "IEM stereo",
  sidefill: "Sidefill",
  custom: "Custom mix",
} as const;

export interface OutputMix {
  id: string;
  type: keyof typeof outputTypes;
  name: string;
  notes: string;
}

export const backlineSections = {
  artist: "Artist-provided backline",
  venue: "Venue-provided equipment",
} as const;

export type BacklineSection = keyof typeof backlineSections;

export interface BacklineEntry {
  id: string;
  stageItemId?: StageItem["id"];
  section: BacklineSection;
  name: string;
  quantity: number;
  specifications: string;
}

export interface Rider {
  artist: string;
  project: string;
  stage: { width: number; depth: number };
  items: StageItem[];
  inputs: InputChannel[];
  outputs: OutputMix[];
  backline?: BacklineEntry[];
  additionalNotes?: string;
  backlineNotes?: Partial<Record<BacklineSection, string>>;
  technicalContact?: { name?: string; email?: string; phone?: string };
}

export function getAdditionalNotes(rider: Rider) {
  return rider.additionalNotes ?? [rider.backlineNotes?.artist, rider.backlineNotes?.venue].filter(Boolean).join("\n\n");
}
