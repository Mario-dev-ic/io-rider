import type { InputChannel, Rider } from "@/features/rider/model";

const channelRows = [
  ["drums", "Kick", "Beta 52A", "Asta corta", false],
  ["drums", "Snare top", "SM57", "Asta corta", false],
  ["drums", "Rack tom", "e604", "Clip", false],
  ["drums", "Floor tom", "e604", "Clip", false],
  ["drums", "Overhead L", "C451 B", "Asta alta", true],
  ["drums", "Overhead R", "C451 B", "Asta alta", true],
  ["bass", "Bass DI", "DI passiva", "", false],
  ["guitar", "Guitar amp", "SM57", "Asta corta", false],
  ["vocal", "Lead vocal", "SM58", "Asta alta", false],
] as const;

const inputs: InputChannel[] = channelRows.map(([stageItemId, source, micDi, stand, phantom], index) => ({
  id: `channel-${index + 1}`, stageItemId, source, micDi, stand, phantom, notes: "",
}));

export const exampleRider: Rider = {
  artist: "The Night Session",
  project: "Quartetto rock · Rider di esempio",
  stage: { width: 8, depth: 6 },
  items: [
    { id: "drums", instrument: "drums", label: "Batteria", x: 4, y: 1.15, rotation: 0, scale: 1 },
    { id: "bass", instrument: "bass", label: "Basso", x: 1.55, y: 2.45, rotation: 0, scale: 1 },
    { id: "guitar", instrument: "guitar", label: "Chitarra", x: 6.45, y: 2.45, rotation: 0, scale: 1 },
    { id: "vocal", instrument: "mic", label: "Voce", x: 4, y: 3.65, rotation: 0, scale: 1 },
    { id: "wedge-bass", instrument: "wedge", label: "Mix 1", x: 1.55, y: 4.7, rotation: 0, scale: 0.72 },
    { id: "wedge-vocal", instrument: "wedge", label: "Mix 2", x: 4, y: 5.1, rotation: 0, scale: 0.72 },
    { id: "wedge-guitar", instrument: "wedge", label: "Mix 3", x: 6.45, y: 4.7, rotation: 0, scale: 0.72 },
    { id: "drum-iem", instrument: "in-ear-monitor", label: "Mix 4–5", x: 5.3, y: 1.15, rotation: 0, scale: 0.72 },
  ],
  inputs,
  outputs: [
    { id: "mix-1", name: "Mix 1 · Basso", type: "wedge", notes: "Voce e cassa" },
    { id: "mix-2", name: "Mix 2 · Voce", type: "wedge", notes: "Voce in primo piano e chitarra" },
    { id: "mix-3", name: "Mix 3 · Chitarra", type: "wedge", notes: "Voce, basso e cassa" },
    { id: "mix-4-5", name: "Mix 4–5 · Batteria", type: "iem-stereo", notes: "Pack IEM al seguito" },
  ],
  backline: [
    { id: "band-guitar", section: "artist", name: "Chitarra e amplificatore", quantity: 1, specifications: "Combo con uscita a microfono" },
    { id: "band-bass", section: "artist", name: "Basso e DI", quantity: 1, specifications: "DI passiva con uscita XLR" },
    { id: "band-iem", section: "artist", name: "Sistema IEM", quantity: 1, specifications: "Ingresso stereo su due XLR" },
    { id: "venue-drums", section: "venue", name: "Batteria", quantity: 1, specifications: "Cassa 22”, tom 12”, timpano 16”, hardware e sgabello" },
    { id: "venue-wedges", section: "venue", name: "Monitor wedge", quantity: 3, specifications: "Tre mix mono separati" },
  ],
  additionalNotes: "La band porta rullante, piatti e pedale cassa. Confermare in anticipo eventuali sostituzioni del backline.",
  technicalContact: { name: "Referente tecnico di esempio", email: "tecnico@example.com" },
};

const englishItemLabels: Readonly<Record<string, string>> = {
  drums: "Drums", bass: "Bass", guitar: "Guitar", vocal: "Vocals",
};
const englishStands: Readonly<Record<string, string>> = {
  "Asta corta": "Short boom",
  "Asta alta": "Tall boom",
};

export const englishExampleRider: Rider = {
  ...exampleRider,
  project: "Four-piece rock band · Sample rider",
  items: exampleRider.items.map((item) => ({ ...item, label: englishItemLabels[item.id] ?? item.label })),
  inputs: exampleRider.inputs.map((input) => ({
    ...input,
    stand: englishStands[input.stand] ?? input.stand,
    micDi: input.micDi === "DI passiva" ? "Passive DI" : input.micDi,
  })),
  outputs: [
    { id: "mix-1", name: "Mix 1 · Bass", type: "wedge", notes: "Vocals and kick" },
    { id: "mix-2", name: "Mix 2 · Vocals", type: "wedge", notes: "Vocals up front, plus guitar" },
    { id: "mix-3", name: "Mix 3 · Guitar", type: "wedge", notes: "Vocals, bass and kick" },
    { id: "mix-4-5", name: "Mix 4–5 · Drums", type: "iem-stereo", notes: "Band brings the IEM pack" },
  ],
  backline: [
    { id: "band-guitar", section: "artist", name: "Guitar and amplifier", quantity: 1, specifications: "Mic the combo amp" },
    { id: "band-bass", section: "artist", name: "Bass and DI", quantity: 1, specifications: "Passive DI with XLR output" },
    { id: "band-iem", section: "artist", name: "IEM system", quantity: 1, specifications: "Stereo input on two XLRs" },
    { id: "venue-drums", section: "venue", name: "Drum kit", quantity: 1, specifications: "22″ kick, 12″ rack tom, 16″ floor tom, hardware and throne" },
    { id: "venue-wedges", section: "venue", name: "Monitor wedges", quantity: 3, specifications: "Three separate mono mixes" },
  ],
  additionalNotes: "The band brings a snare, cymbals and kick pedal. Please confirm any backline substitutions in advance.",
  technicalContact: { name: "Sample technical contact", email: "tecnico@example.com" },
};
