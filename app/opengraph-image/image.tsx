import { ImageResponse } from "next/og";
import { library } from "@/features/rider/library";
import { BrandMark } from "../brand-mark";

const size = { width: 1200, height: 630 };

export function renderOpenGraphImage() {
  const items = [
    { instrument: "drums", x: 208, y: 58 },
    { instrument: "bass", x: 94, y: 151 },
    { instrument: "guitar", x: 321, y: 151 },
    { instrument: "mic", x: 208, y: 216 },
  ] as const;

  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", alignItems: "center",
      justifyContent: "space-between", padding: 70, background: "#f8f2e7", color: "#271f1a",
    }}>
      <div style={{ display: "flex", flexDirection: "column", width: 540 }}>
        <BrandMark size={86} />
        <div style={{ fontSize: 70, fontWeight: 700, lineHeight: 1.07, marginTop: 32 }}>Technical rider builder</div>
        <div style={{ fontSize: 25, color: "#952f20", marginTop: 24 }}>Stage plot · Backline · Channel lists</div>
      </div>
      <svg width="420" height="320" viewBox="0 0 420 320">
        <rect x="1" y="1" width="418" height="318" rx="8" fill="#342921" stroke="#8c7564" />
        {Array.from({ length: 11 }, (_, i) =>
          <path key={i} d={`M${35 * (i + 1)} 2v316`} stroke="#514035" />)}
        {Array.from({ length: 7 }, (_, i) =>
          <path key={i} d={`M2 ${40 * (i + 1)}h416`} stroke="#514035" />)}
        {items.map(({ instrument, x, y }) => (
          <g key={instrument} transform={`translate(${x - 34} ${y - 34})`}>
            <rect width="68" height="68" rx="7" fill="#50352b" stroke="#c08868" />
            <g transform="translate(2 2)">
              {library[instrument].paths.map((path) =>
                <path key={path} d={path} fill="none" stroke="#ffddbb" strokeWidth="1.8" />)}
            </g>
          </g>
        ))}
      </svg>
    </div>,
    size,
  );
}
