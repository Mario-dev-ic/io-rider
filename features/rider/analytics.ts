import { track } from "@vercel/analytics";
import type { Instrument } from "./model";

type ExportStep = "opened" | "requested" | "download_started" | "failed" | "cancelled";

type RiderEvents = {
  "Editor view": {
    view: "backline" | "stage" | "channels" | "mixer";
    entry: "navigation" | "stage_preview" | "export";
  };
  "Stage item added": { instrument: Instrument };
  "Mobile export menu opened": undefined;
  "PDF export": { step: ExportStep; sections?: number };
  "Mixer export": {
    step: Exclude<ExportStep, "opened" | "cancelled"> | "base_file_failed" | "format_failed";
    mixer: "x32" | "m32" | "xr18" | "x18" | "mr18" | "ui24r" | "wing";
  };
};

export function trackRiderEvent<Event extends keyof RiderEvents>(name: Event, properties: RiderEvents[Event]) {
  track(name, properties);
}
