import { ImageResponse } from "next/og";
import { library } from "@/features/rider/library";

export const alt = "i/o Technical Rider Builder with a stage plot showing drums, guitars, and a vocal microphone";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const items = [
    { instrument: "drums", x: 208, y: 58 },
    { instrument: "bass", x: 94, y: 151 },
    { instrument: "guitar", x: 321, y: 151 },
    { instrument: "mic", x: 208, y: 216 },
  ] as const;

  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", alignItems: "center",
      justifyContent: "space-between", padding: 70, background: "#17181b", color: "#eeeef0",
    }}>
      <div style={{ display: "flex", flexDirection: "column", width: 540 }}>
        <div style={{
          display: "flex", width: 86, height: 86, borderRadius: 18, background: "#acd0ff",
          color: "#111b2a", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 700,
        }}>i/o</div>
        <div style={{ fontSize: 70, fontWeight: 700, lineHeight: 1.07, marginTop: 32 }}>Technical rider builder</div>
        <div style={{ fontSize: 25, color: "#acd0ff", marginTop: 24 }}>Stage plot · Backline · Channel lists</div>
      </div>
      <svg width="420" height="320" viewBox="0 0 420 320">
        <rect x="1" y="1" width="418" height="318" rx="8" fill="#222429" stroke="#525762" />
        {Array.from({ length: 11 }, (_, i) =>
          <path key={i} d={`M${35 * (i + 1)} 2v316`} stroke="#343741" />)}
        {Array.from({ length: 7 }, (_, i) =>
          <path key={i} d={`M2 ${40 * (i + 1)}h416`} stroke="#343741" />)}
        {items.map(({ instrument, x, y }) => (
          <g key={instrument} transform={`translate(${x - 34} ${y - 34})`}>
            <rect width="68" height="68" rx="7" fill="#2d415d" stroke="#8fbaef" />
            <g transform="translate(2 2)">
              {library[instrument].paths.map((path) =>
                <path key={path} d={path} fill="none" stroke="#acd0ff" strokeWidth="1.8" />)}
            </g>
          </g>
        ))}
      </svg>
    </div>,
    size,
  );
}
