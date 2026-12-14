import type { Instrument } from "./model";

export const instrumentGroups = [
  "Drums & Percussion", "Guitars & Bass", "Strings", "Woodwinds", "Brass",
  "Keys", "Playback", "Backline", "Audio",
] as const;

// Shared 64 × 64 SVG paths for the library and stage renderer.
interface InstrumentDefinition {
  name: string;
  group: (typeof instrumentGroups)[number];
  keywords?: string;
  inputs: string[];
  initialInputCount?: number;
  paths: string[];
}

export const library: Record<Instrument, InstrumentDefinition> = {
  drums: { name: "Drum kit", group: "Drums & Percussion", initialInputCount: 4, inputs: ["KICK IN", "KICK OUT", "SNARE TOP", "SNARE BOTTOM", "RACK TOM", "FLOOR TOM", "HI-HAT", "OVERHEAD 1", "OVERHEAD 2"], paths: ["M32 29a13 13 0 1 0 0 26 13 13 0 1 0 0-26Z M32 34a8 8 0 1 0 0 16 8 8 0 1 0 0-16Z", "M24 13a8 8 0 1 0 0 16 8 8 0 1 0 0-16Z M43 12a8 8 0 1 0 0 16 8 8 0 1 0 0-16Z M12 28a8 8 0 1 0 0 16 8 8 0 1 0 0-16Z M53 28a8 8 0 1 0 0 16 8 8 0 1 0 0-16Z"] },
  guitar: { name: "Electric guitar", group: "Guitars & Bass", inputs: ["Guitar"], paths: ["M29 30V8h7v22c5-7 11 0 8 6-2 4 5 5 4 13-1 8-8 12-16 12s-15-4-16-12c-1-8 6-9 4-13-3-6 4-10 9-6Z M28 39h9m-9 6h9m-9 6h9"] },
  bass: { name: "Bass guitar", group: "Guitars & Bass", inputs: ["Bass DI"], paths: ["M30 33V5h8v28l6-6c6 4-1 9 2 15 7 11-2 17-13 17s-19-6-15-15c2-5 0-12 5-15l7 4Z M28 40h10m-10 6h10m-10 6h10"] },
  "acoustic-guitar": {
    name: "Acoustic guitar", group: "Guitars & Bass", keywords: "steel string folk dreadnought", inputs: ["Acoustic guitar"],
    paths: [
      "M29 12l-2-9h10l-2 9v14c8-4 15 1 14 8l-1 5c0 3 6 6 6 12 0 7-8 10-22 10S10 58 10 51c0-6 6-9 6-12l-1-5c-1-7 6-12 14-8Z",
      "M29 12h6v25h-6Z M28 42a6 6 0 1 0 8 0 M24 52h16v3H24Z",
    ],
  },
  "classical-guitar": {
    name: "Classical guitar", group: "Guitars & Bass", keywords: "nylon flamenco spanish", inputs: ["Classical guitar"],
    paths: [
      "M27 13 25 3h14l-2 10v12c8-3 13 2 12 8l-2 6c-1 4 6 6 6 13 0 6-7 9-21 9s-21-3-21-9c0-7 7-9 6-13l-2-6c-1-6 4-11 12-8Z",
      "M29 6v4m6-4v4M27 13h10v23H27Z M27 39a7 7 0 1 0 10 0 M24 52h16v3H24Z",
    ],
  },
  violin: {
    name: "Violin", group: "Strings", keywords: "fiddle bowed", inputs: ["Violin"],
    paths: ["M30 7h4v17c7-3 11 0 10 5-1 3-5 3-4 7 0 3 7 4 7 11 0 5-6 9-15 9s-15-4-15-9c0-7 7-8 7-11 1-4-3-4-4-7-1-5 3-8 10-5Z M30 12h4v28h-4Z M27 44h10m-7 4 2 6 2-6Z M52 10v45"],
  },
  viola: {
    name: "Viola", group: "Strings", keywords: "alto bowed", inputs: ["Viola"],
    paths: ["M29 5h6v17c8-2 12 1 11 7-1 3-6 4-5 8 1 3 8 3 8 12 0 6-8 10-17 10s-17-4-17-10c0-9 7-9 8-12 1-4-4-5-5-8-1-6 3-9 11-7Z M30 13h4v28h-4Z M25 43h14m-11 5 4 8 4-8Z M54 10v46"],
  },
  cello: {
    name: "Cello", group: "Strings", keywords: "violoncello bowed", inputs: ["Cello"],
    paths: ["M29 5h6v17c8-3 13 1 12 7-1 4-6 3-5 8 0 4 8 4 8 11 0 6-8 10-18 10s-18-4-18-10c0-7 8-7 8-11 1-5-4-4-5-8-1-6 4-10 12-7Z M29 13h6v27h-6Z M26 42h12m-10 6 4 7 4-7Z M32 58v5 M55 11v44"],
  },
  "double-bass": {
    name: "Double bass", group: "Strings", keywords: "upright contrabass acoustic bass bowed", inputs: ["Double bass"],
    paths: ["M28 3h8v18l12 10-3 6c0 4 8 5 8 13 0 6-9 9-21 9s-21-3-21-9c0-8 8-9 8-13l-3-6 12-10Z M28 12h8v28h-8Z M24 42h16m-12 5 4 9 4-9Z M32 59v4"],
  },
  flute: {
    name: "Flute", group: "Woodwinds", keywords: "transverse concert flute", inputs: ["Flute"],
    paths: ["M4 28h55v8H4Z M15 28v8m40-8v8 M9 31h3m8-1v4m5-4v4m5-4v4m5-4v4m5-4v4m5-4v4m5-4v4"],
  },
  clarinet: {
    name: "Clarinet", group: "Woodwinds", keywords: "reed", inputs: ["Clarinet"],
    paths: ["M30 4h4l2 9v30l6 13H22l6-13V13Z M24 53h16 M29 15h6m-6 6h6m-6 6h6m-6 6h6m-6 6h6"],
  },
  oboe: {
    name: "Oboe", group: "Woodwinds", keywords: "double reed", inputs: ["Oboe"],
    paths: ["M30 3h4v8l2 4v30l4 10c-4 4-12 4-16 0l4-10V15l2-4Z M30 10h4m-5 8h6m-6 6h6m-6 6h6m-6 6h6m-6 6h6 M26 53h12"],
  },
  "alto-sax": {
    name: "Alto saxophone", group: "Woodwinds", keywords: "alto sax horn reed", inputs: ["Alto sax"],
    paths: ["M18 10l10 4 2 11v22c0 6 10 6 10 0V34l-4-8h15l-4 8v14c0 15-24 15-24 0V27l-1-8-7-4Z M36 26h15 M25 27h5m-5 6h5m-5 6h5"],
  },
  "tenor-sax": {
    name: "Tenor saxophone", group: "Woodwinds", keywords: "tenor sax horn reed", inputs: ["Tenor sax"],
    paths: ["M14 12l13-6 8 7-5 13v21c0 8 12 8 12 0V33l-4-12h17l-5 12v15c0 17-28 17-28 0V24l5-11-11 5Z M38 21h17 M24 27h6m-6 6h6m-6 6h6"],
  },
  trumpet: {
    name: "Trumpet", group: "Brass", keywords: "horn", inputs: ["Trumpet"],
    paths: ["M4 29h32c10 0 14-5 23-8v22c-9-3-13-8-23-8H4Z M59 21v22 M8 29v6 M17 35v7c0 5 22 5 22 0v-7 M19 29v-8m8 8v-8m8 8v-8 M16 21h6m2 0h6m2 0h6"],
  },
  trombone: {
    name: "Trombone", group: "Brass", keywords: "slide horn", inputs: ["Trombone"],
    paths: ["M6 22h28c11 0 15-4 24-7v20c-9-5-13-7-24-7H6Z M58 15v20 M12 28v7h39a6 6 0 0 1 0 12H12v-5h38a1 1 0 1 0 0-2H12m17-5v12"],
  },
  "french-horn": {
    name: "French horn", group: "Brass", keywords: "horn", inputs: ["French horn"],
    paths: ["M8 15h8l6 6m-11-6v4l10 5 M22 21c12-8 27 0 27 12 0 11-8 18-19 18-9 0-16-5-16-13 0-6 5-11 12-11 6 0 11 4 11 9 0 4-3 7-7 7 M34 46c9 2 14 4 24 8V35c-7 4-12 4-19 4 M25 21v-6m6 5v-6m6 7v-6"],
  },
  tuba: {
    name: "Tuba", group: "Brass", keywords: "low brass", inputs: ["Tuba"],
    paths: ["M31 10h28c-7 5-9 10-9 17v18a14 14 0 0 1-28 0V25H10v-5h17v24a9 9 0 0 0 18 0V29c0-9-5-15-14-19Z M18 29v15a18 18 0 1 0 36 0V26 M18 32h14m-14 6h14m-14 6h14"],
  },
  keys: { name: "Keyboard", group: "Keys", inputs: ["Keys L", "Keys R"], paths: ["M4 19h56v26H4Z M8 27h48v14H8Z M14 27v14m6-14v14m6-14v14m6-14v14m6-14v14m6-14v14m6-14v14 M9 23h10m25 0h3m4 0h4"] },
  amp: { name: "Amplifier", group: "Backline", inputs: [], paths: ["M7 15h50v34H7Z M11 25h42v20H11Z M12 20h15m10 0h2m4 0h2m4 0h2 M15 31h34m-34 5h34m-34 5h34"] },
  mic: { name: "Vocal mic", group: "Audio", inputs: ["Vocal"], paths: ["M28 13a4 4 0 1 1 8 0v12h-8Z M32 25v13m0 0-13 11m13-11 13 11m-13-11v16 M28 17h8"] },
  wedge: { name: "Monitor wedge", group: "Audio", inputs: [], paths: ["M13 21h38l8 24H5Z M17 26h30l5 14H12Z M20 31h24m-26 5h28"] },
  di: { name: "DI box", group: "Audio", inputs: [], paths: ["M17 16h30v32H17Z M22 22h20v12H22Z M22 40h6m8 0h6 M26 16V9m12 39v7"] },
  "backing-tracks": {
    name: "Backing tracks", group: "Playback", keywords: "sequences sequenze stems playback sampler",
    inputs: ["TRACKS L", "TRACKS R"],
    paths: ["M9 13h46v38H9Z M9 23h46 M15 18h3m4 0h3", "M15 37h5l4-8 5 16 6-14 5 9 4-3h5"],
  },
  "playback-laptop": {
    name: "Playback laptop", group: "Playback", keywords: "computer macbook sequenze sequences backing tracks",
    inputs: ["PLAYBACK L", "PLAYBACK R"],
    paths: ["M12 12h40v29H12Z M12 41 5 48v4h54v-4l-7-7 M25 48h14", "M27 20v13l11-6.5Z"],
  },
  "in-ear-monitor": {
    name: "In-ear monitor", group: "Audio", keywords: "iem earbuds in ear personal monitor",
    inputs: [],
    paths: ["M14 30v-6a10 10 0 0 1 20 0v5 M14 29h7l4 4v7h-5a6 6 0 0 1-6-6Z M34 29h6a6 6 0 0 1 6 6v5h-7l-5-5Z", "M21 40v5a9 9 0 0 0 18 0v-5 M47 32l5-3v11l-5-3 M25 36l4 3"],
  },
};

export const instruments = Object.keys(library) as Instrument[];
