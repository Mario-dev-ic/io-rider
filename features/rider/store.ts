import { create } from "zustand";
import { persist } from "zustand/middleware";
import { library } from "./library";
import type { BacklineEntry, BacklineSection, InputChannel, Instrument, OutputMix, Rider, StageItem } from "./model";

export const MAX_INPUTS_PER_ITEM = 128;

function moveById<T extends { id: string }>(entries: T[], id: string, position: number) {
  const from = entries.findIndex((entry) => entry.id === id);
  if (from < 0 || from === position || !Number.isInteger(position) || position < 0 || position >= entries.length) return;
  const reordered = [...entries];
  const [entry] = reordered.splice(from, 1);
  reordered.splice(position, 0, entry);
  return reordered;
}

function createChannel(item: StageItem, index: number, id: string): Rider["inputs"][number] {
  const instrument = library[item.instrument];
  const fallback = item.instrument === "drums"
    ? `DRUMS ${index + 1}`
    : `${item.label || instrument.name} ${index + 1}`;
  return {
    id, stageItemId: item.id,
    source: instrument.inputs[index] ?? fallback,
    micDi: "", stand: "", phantom: false, notes: "",
  };
}

function channelsFor(item: StageItem): Rider["inputs"] {
  const { inputs, initialInputCount } = library[item.instrument];
  return Array.from({ length: initialInputCount ?? inputs.length }, (_, index) =>
    createChannel(item, index, `${item.id}-input-${index}`));
}

const items: StageItem[] = [
  { id: "demo-drums", instrument: "drums", label: "Drums", x: 4, y: 1.15 },
  { id: "demo-bass", instrument: "bass", label: "Bass", x: 1.6, y: 2.45 },
  { id: "demo-guitar", instrument: "guitar", label: "Guitar", x: 6.4, y: 2.45 },
  { id: "demo-keys", instrument: "keys", label: "Keys", x: 2.1, y: 4.1 },
  { id: "demo-vocal", instrument: "mic", label: "Lead vocal", x: 4, y: 3.75 },
  { id: "demo-wedge", instrument: "wedge", label: "Wedge", x: 4, y: 5.13 },
].map((item) => ({ ...item, instrument: item.instrument as Instrument, rotation: 0, scale: 1 }));

const initial: Rider = {
  artist: "Untitled artist", project: "Live show", stage: { width: 8, depth: 6 },
  items, inputs: items.flatMap(channelsFor), outputs: [],
};

interface SavedRider {
  id: string;
  rider: Rider;
}

const initialRiderId = "first-rider";

interface EditorState {
  rider: Rider;
  activeRiderId: string;
  savedRiders: SavedRider[];
  createRider: () => void;
  openRider: (id: string) => void;
  selected: string[];
  past: Rider[];
  future: Rider[];
  grid: boolean;
  toggleGrid: () => void;
  select: (id?: string, extend?: boolean) => void;
  add: (instrument: Instrument) => void;
  remove: () => void;
  setInputCount: (id: string, count: number) => void;
  addInput: () => void;
  updateInput: (id: string, patch: Partial<Omit<InputChannel, "id">>) => void;
  moveInput: (id: string, position: number) => void;
  moveInputGroup: (id: string, position: number) => void;
  removeInput: (id: string) => void;
  addOutput: () => void;
  updateOutput: (id: string, patch: Partial<Omit<OutputMix, "id">>) => void;
  moveOutput: (id: string, position: number) => void;
  removeOutput: (id: string) => void;
  addBackline: (section: BacklineSection) => void;
  updateBackline: (id: string, patch: Partial<Omit<BacklineEntry, "id" | "stageItemId">>) => void;
  removeBackline: (id: string) => void;
  updateItem: (id: string, patch: Partial<Pick<StageItem, "label" | "x" | "y" | "rotation" | "scale">>) => void;
  updateRider: (patch: Partial<Pick<Rider, "artist" | "project" | "stage" | "additionalNotes" | "technicalContact">>) => void;
  travel: (direction: "undo" | "redo") => void;
}

export const useEditor = create<EditorState>()(persist((set, get) => {
  function commit(rider: Rider, selected = get().selected) {
    set(({ rider: previous, past }) => ({ rider, selected, past: [...past.slice(-49), previous], future: [] }));
  }

  function switchRider(next: SavedRider) {
    const { rider, activeRiderId, savedRiders } = get();
    set({
      rider: next.rider, activeRiderId: next.id,
      savedRiders: [{ id: activeRiderId, rider }, ...savedRiders.filter(({ id }) => id !== next.id)],
      selected: [], past: [], future: [],
    });
  }

  return {
    rider: initial, selected: [], past: [], future: [], grid: true,
    activeRiderId: initialRiderId, savedRiders: [],
    createRider: () => switchRider({
      id: crypto.randomUUID(),
      rider: {
        artist: "Untitled artist", project: "Untitled rider", stage: { width: 8, depth: 6 },
        items: [], inputs: [], outputs: [],
      },
    }),
    openRider: (id) => {
      const next = get().savedRiders.find((entry) => entry.id === id);
      if (next) switchRider(next);
    },
    toggleGrid: () => set(({ grid }) => ({ grid: !grid })),
    select: (id, extend) => set(({ selected }) => ({
      selected: !id ? [] : !extend ? [id] : selected.includes(id)
        ? selected.filter((itemId) => itemId !== id) : [...selected, id],
    })),
    add: (instrument) => {
      const { rider } = get();
      const offset = (rider.items.length % 5 - 2) * 0.3;
      const item: StageItem = {
        id: crypto.randomUUID(), instrument, label: library[instrument].name,
        x: rider.stage.width / 2 + offset, y: rider.stage.depth / 2 + offset, rotation: 0, scale: 1,
      };
      const equipment: BacklineEntry = {
        id: crypto.randomUUID(), stageItemId: item.id, section: "artist",
        name: item.label, quantity: 1, specifications: "",
      };
      commit({
        ...rider,
        items: [...rider.items, item],
        inputs: [...rider.inputs, ...channelsFor(item)],
        backline: [...(rider.backline ?? []), equipment],
      }, [item.id]);
    },
    remove: () => {
      const { rider, selected } = get();
      if (!selected.length) return;
      commit({
        ...rider,
        items: rider.items.filter(({ id }) => !selected.includes(id)),
        inputs: rider.inputs.filter(({ stageItemId }) => !stageItemId || !selected.includes(stageItemId)),
        backline: rider.backline?.filter(({ stageItemId }) => !stageItemId || !selected.includes(stageItemId)),
      }, []);
    },
    setInputCount: (id, count) => {
      const { rider } = get();
      const item = rider.items.find((entry) => entry.id === id);
      if (!item || !Number.isInteger(count) || count < 0 || count > MAX_INPUTS_PER_ITEM) return;

      const linked = rider.inputs.filter((channel) => channel.stageItemId === id);
      if (count === linked.length) return;
      if (count < linked.length) {
        const removed = new Set(linked.slice(count).map((channel) => channel.id));
        commit({ ...rider, inputs: rider.inputs.filter((channel) => !removed.has(channel.id)) });
        return;
      }

      const lastLinked = rider.inputs.findLastIndex((channel) => channel.stageItemId === id);
      const insertAt = lastLinked < 0 ? rider.inputs.length : lastLinked + 1;
      const added = Array.from({ length: count - linked.length }, (_, index) =>
        createChannel(item, linked.length + index, crypto.randomUUID()));
      commit({ ...rider, inputs: [...rider.inputs.slice(0, insertAt), ...added, ...rider.inputs.slice(insertAt)] });
    },
    addInput: () => {
      const { rider } = get();
      const input: InputChannel = {
        id: crypto.randomUUID(), source: "New input", micDi: "", stand: "", phantom: false, notes: "",
      };
      commit({ ...rider, inputs: [...rider.inputs, input] });
    },
    updateInput: (id, patch) => {
      const { rider } = get();
      const channel = rider.inputs.find((input) => input.id === id);
      if (!channel || Object.entries(patch).every(([key, value]) => channel[key as keyof InputChannel] === value)) return;
      if (patch.stageItemId && patch.stageItemId !== channel.stageItemId &&
        (!rider.items.some((item) => item.id === patch.stageItemId) ||
          rider.inputs.filter((input) => input.stageItemId === patch.stageItemId).length >= MAX_INPUTS_PER_ITEM)) return;
      commit({ ...rider, inputs: rider.inputs.map((input) => input.id === id ? { ...input, ...patch } : input) });
    },
    moveInput: (id, position) => {
      const { rider } = get();
      const inputs = moveById(rider.inputs, id, position);
      if (inputs) commit({ ...rider, inputs });
    },
    moveInputGroup: (id, position) => {
      const { rider } = get();
      const from = rider.inputs.findIndex((input) => input.id === id);
      const source = rider.inputs[from];
      const target = rider.inputs[position];
      if (!source || !target || from === position) return;
      if (!source.stageItemId) {
        get().moveInput(id, position);
        return;
      }
      if (target.stageItemId === source.stageItemId) return;

      const group = rider.inputs.filter((input) => input.stageItemId === source.stageItemId);
      const inputs = rider.inputs.filter((input) => input.stageItemId !== source.stageItemId);
      const insertAt = inputs.indexOf(target) + (position > from ? 1 : 0);
      inputs.splice(insertAt, 0, ...group);
      if (inputs.some((input, index) => input !== rider.inputs[index])) commit({ ...rider, inputs });
    },
    removeInput: (id) => {
      const { rider } = get();
      const inputs = rider.inputs.filter((input) => input.id !== id);
      if (inputs.length !== rider.inputs.length) commit({ ...rider, inputs });
    },
    addOutput: () => {
      const { rider } = get();
      const output: OutputMix = { id: crypto.randomUUID(), name: "New mix", type: "wedge", notes: "" };
      commit({ ...rider, outputs: [...rider.outputs, output] });
    },
    updateOutput: (id, patch) => {
      const { rider } = get();
      const output = rider.outputs.find((entry) => entry.id === id);
      if (!output || Object.entries(patch).every(([key, value]) => output[key as keyof OutputMix] === value)) return;
      commit({ ...rider, outputs: rider.outputs.map((entry) => entry.id === id ? { ...entry, ...patch } : entry) });
    },
    moveOutput: (id, position) => {
      const { rider } = get();
      const outputs = moveById(rider.outputs, id, position);
      if (outputs) commit({ ...rider, outputs });
    },
    removeOutput: (id) => {
      const { rider } = get();
      const outputs = rider.outputs.filter((entry) => entry.id !== id);
      if (outputs.length !== rider.outputs.length) commit({ ...rider, outputs });
    },
    addBackline: (section) => {
      const { rider } = get();
      const entry: BacklineEntry = { id: crypto.randomUUID(), section, name: "", quantity: 1, specifications: "" };
      commit({ ...rider, backline: [...(rider.backline ?? []), entry] });
    },
    updateBackline: (id, patch) => {
      const { rider } = get();
      const entry = rider.backline?.find((row) => row.id === id);
      if (!entry || Object.entries(patch).every(([key, value]) => entry[key as keyof BacklineEntry] === value)) return;
      if (patch.quantity !== undefined && (!Number.isSafeInteger(patch.quantity) || patch.quantity < 1)) return;
      commit({ ...rider, backline: rider.backline?.map((row) => row.id === id ? { ...row, ...patch } : row) });
    },
    removeBackline: (id) => {
      const { rider } = get();
      const backline = rider.backline?.filter((row) => row.id !== id);
      if (backline && backline.length !== rider.backline?.length) commit({ ...rider, backline });
    },
    updateItem: (id, patch) => {
      const { rider } = get();
      commit({ ...rider, items: rider.items.map((item) => item.id === id ? { ...item, ...patch } : item) });
    },
    updateRider: (patch) => {
      const { rider } = get();
      const stage = patch.stage;
      const items = stage ? rider.items.map((item) => ({
        ...item, x: Math.min(item.x, stage.width), y: Math.min(item.y, stage.depth),
      })) : rider.items;
      commit({ ...rider, ...patch, items });
    },
    travel: (direction) => set(({ rider, past, future, selected }) => {
      const next = direction === "undo" ? past.at(-1) : future[0];
      if (!next) return {};
      return {
        rider: next, selected: selected.filter((id) => next.items.some((item) => item.id === id)),
        past: direction === "undo" ? past.slice(0, -1) : [...past, rider],
        future: direction === "undo" ? [rider, ...future] : future.slice(1),
      };
    }),
  };
}, {
  name: "io-rider",
  version: 2,
  partialize: ({ rider, grid, activeRiderId, savedRiders }) => ({ rider, grid, activeRiderId, savedRiders }),
  migrate: (stored, version) => {
    const persisted = stored as Pick<EditorState, "rider" | "grid" | "activeRiderId" | "savedRiders">;
    return version === 1
      ? { rider: persisted.rider, grid: persisted.grid, activeRiderId: initialRiderId, savedRiders: [] }
      : persisted;
  },
}));
