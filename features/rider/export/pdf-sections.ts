export const pdfSections = [
  { id: "backline", title: "Backline", description: "Artist-provided and venue-provided equipment" },
  { id: "stage", title: "Stage plot", description: "Vector diagram with instrument positions" },
  { id: "channels", title: "Channel list", description: "Input channels and output mixes" },
] as const;

export type PdfSection = (typeof pdfSections)[number]["id"];
