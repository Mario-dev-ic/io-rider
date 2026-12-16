import { library } from "@/features/rider/library";
import type { PublicLocale } from "../public-locales";
import { englishExampleRider, exampleRider } from "./example-rider";
import styles from "./page.module.css";

export function ExampleStagePlot({ locale }: { locale: PublicLocale }) {
  const italian = locale === "it";
  const rider = italian ? exampleRider : englishExampleRider;
  const { width, depth } = rider.stage;
  const scale = 68;
  return (
    <svg className={styles.diagram} viewBox="0 0 640 472" role="img"
      aria-label={italian
        ? "Batteria al centro verso il fondo, basso a sinistra, chitarra a destra e voce davanti al centro. Tre wedge sul fronte e in-ear per la batteria."
        : "Drums upstage centre, bass on the left, guitar on the right and vocals downstage centre. Three front wedges and in-ears for the drummer."}>
      <defs>
        <pattern id="example-stage-grid" width={34} height={34} patternUnits="userSpaceOnUse">
          <path d="M34 0H0V34" fill="none" stroke="var(--plot-grid, var(--line))" />
        </pattern>
      </defs>
      <text x="320" y="21" className={styles.orientation}>{italian ? "FONDO PALCO" : "UPSTAGE"}</text>
      <g transform="translate(48 32)">
        <rect width={width * scale} height={depth * scale} rx="8" fill="var(--plot-stage, var(--surface))" />
        <rect width={width * scale} height={depth * scale} rx="8" fill="url(#example-stage-grid)" stroke="var(--plot-edge, var(--accent-line))" />
        {rider.items.map((item) => {
          const size = 53 * item.scale;
          return <g key={item.id} transform={`translate(${item.x * scale} ${item.y * scale})`}>
            <rect x={-size / 2} y={-size / 2} width={size} height={size} rx="6" fill="var(--plot-tile, var(--tint))" stroke="var(--plot-tile-edge, var(--accent-line))" />
            <g transform={`scale(${size / 72}) translate(-32 -32)`}>
              {library[item.instrument].paths.map((path) =>
                <path key={path} d={path} fill="none" stroke="var(--plot-ink, var(--accent))" strokeWidth="2" strokeLinejoin="round" />)}
            </g>
            <text y={size / 2 + 19} className={styles.instrumentLabel}>{item.label}</text>
          </g>;
        })}
      </g>
      <text x="320" y="465" className={styles.orientation}>{italian ? "PUBBLICO" : "AUDIENCE"}</text>
    </svg>
  );
}
