import { Document, G, Line, Page, Path, Rect, StyleSheet, Svg, Text, View, pdf } from "@react-pdf/renderer";
import { library } from "../library";
import { backlineSections, getAdditionalNotes, outputTypes, type Rider } from "../model";
import { pdfSections, type PdfSection } from "./pdf-sections";

const styles = StyleSheet.create({
  page: { padding: 40, paddingBottom: 55, fontSize: 10, fontFamily: "Helvetica", color: "#111111" },
  brand: { color: "#444444", fontSize: 9, fontFamily: "Helvetica-Bold", marginBottom: 12 },
  title: { fontSize: 24, fontFamily: "Helvetica-Bold", marginBottom: 5 },
  project: { fontSize: 12, color: "#444444", marginBottom: 12 },
  meta: { color: "#444444", marginBottom: 12 },
  heading: { fontSize: 13, fontFamily: "Helvetica-Bold", marginTop: 16, marginBottom: 8 },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#dddddd" },
  tableHeading: { borderBottomWidth: 0.8, borderColor: "#555555", fontFamily: "Helvetica-Bold" },
  cell: { paddingHorizontal: 5, paddingVertical: 6 },
  empty: { color: "#444444", paddingVertical: 6 },
  notes: { marginTop: 6, lineHeight: 1.35 },
  contact: { marginBottom: 8, padding: 12, borderWidth: 0.6, borderColor: "#dddddd" },
  contactTitle: { fontFamily: "Helvetica-Bold", marginBottom: 6 },
  contactFields: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  contactField: { flexGrow: 1, flexBasis: 105 },
  contactLabel: { color: "#444444", fontSize: 8, marginBottom: 2 },
  footer: { position: "absolute", bottom: 25, left: 40, right: 40, fontSize: 9, color: "#444444" },
});

function StageDiagram({ rider, grid }: { rider: Rider; grid: boolean }) {
  const boxWidth = 515;
  const boxHeight = 440;
  const { width, depth } = rider.stage;
  const unit = Math.min((boxWidth - 68) / width, (boxHeight - 80) / depth);
  const x = (boxWidth - width * unit) / 2;
  const y = (boxHeight - depth * unit) / 2;
  const size = Math.min(46, unit * 0.94);

  return <Svg width={boxWidth} height={boxHeight}>
    <Rect x={x} y={y} width={width * unit} height={depth * unit} fill="#ffffff" stroke="#555555" strokeWidth={0.8} />
    <Text x={boxWidth / 2} y={y - 19} style={{ textAnchor: "middle", fontSize: 9 }}>UPSTAGE</Text>
    <Text x={boxWidth / 2} y={y + depth * unit + 26} style={{ textAnchor: "middle", fontSize: 9 }}>DOWNSTAGE / AUDIENCE</Text>
    {grid && Array.from({ length: Math.ceil(width * 2) - 1 }, (_, index) => {
      const px = x + (index + 1) * unit / 2;
      return <Line key={index} x1={px} x2={px} y1={y} y2={y + depth * unit} stroke="#e5e5e5" strokeWidth={0.5} />;
    })}
    {grid && Array.from({ length: Math.ceil(depth * 2) - 1 }, (_, index) => {
      const py = y + (index + 1) * unit / 2;
      return <Line key={index} x1={x} x2={x + width * unit} y1={py} y2={py} stroke="#e5e5e5" strokeWidth={0.5} />;
    })}
    {rider.items.map((item) => {
      const cx = x + item.x * unit;
      const cy = y + item.y * unit;
      const scale = size * item.scale / 70;
      const radius = scale * 35;
      const label = item.label.length > 22 ? `${item.label.slice(0, 21)}…` : item.label;
      return <G key={item.id}>
        <Rect x={cx - radius} y={cy - radius} width={radius * 2} height={radius * 2}
          rx={3} fill="#fff" stroke="#555555" strokeWidth={0.7} />
        <G transform={`translate(${cx}, ${cy}) rotate(${item.rotation}) scale(${scale}) translate(-32, -32)`}>
          {library[item.instrument].paths.map((path) =>
            <Path key={path} d={path} fill="none" stroke="#111111" strokeWidth={1.7} strokeLinejoin="round" />)}
        </G>
        <Text x={Math.max(45, Math.min(boxWidth - 45, cx))} y={cy + radius + 10}
          style={{ textAnchor: "middle", fontSize: 8 }}>{label}</Text>
      </G>;
    })}
  </Svg>;
}

const inputColumns = [
  ["Ch.", "8%"], ["Source", "23%"], ["Mic / DI", "19%"], ["Stand", "15%"], ["48 V", "8%"], ["Notes", "27%"],
] as const;
const outputColumns = [["Mix", "30%"], ["Type", "25%"], ["Notes", "45%"]] as const;
const backlineColumns = [["Qty", "10%"], ["Instrument / equipment", "32%"], ["Specifications", "58%"]] as const;

function PdfRow({ cells, columns, heading = false }: {
  cells: readonly string[];
  columns: readonly (readonly [string, string])[];
  heading?: boolean;
}) {
  return <View style={heading ? [styles.row, styles.tableHeading] : styles.row} wrap={heading ? false : undefined}>
    {columns.map(([key, width], index) =>
      <Text key={key} style={[styles.cell, { width }]}>{cells[index] || "—"}</Text>)}
  </View>;
}

function BacklineContent({ rider }: { rider: Rider }) {
  const notes = getAdditionalNotes(rider);
  return <>{(["artist", "venue"] as const).map((section) => {
    const entries = rider.backline?.filter((entry) => entry.section === section) ?? [];
    return <View key={section}>
      <Text style={styles.heading} minPresenceAhead={42}>{backlineSections[section]}</Text>
      <PdfRow heading columns={backlineColumns} cells={backlineColumns.map(([label]) => label)} />
      {entries.map((entry) => <PdfRow key={entry.id} columns={backlineColumns}
        cells={[String(entry.quantity), entry.name, entry.specifications]} />)}
      {!entries.length && <Text style={styles.empty}>No items listed.</Text>}
    </View>;
  })}
    {notes && <>
      <Text style={styles.heading} minPresenceAhead={16}>Additional notes</Text>
      <Text style={styles.notes}>{notes}</Text>
    </>}
  </>;
}

function ChannelContent({ rider }: { rider: Rider }) {
  return <>
    <Text style={styles.heading} minPresenceAhead={42}>Input list</Text>
    <PdfRow heading columns={inputColumns} cells={inputColumns.map(([label]) => label)} />
    {rider.inputs.map((input, index) => <PdfRow key={input.id} columns={inputColumns}
      cells={[String(index + 1), input.source, input.micDi, input.stand, input.phantom ? "Yes" : "No", input.notes]} />)}
    {!rider.inputs.length && <Text style={styles.empty}>No inputs listed.</Text>}
    <Text style={styles.heading} minPresenceAhead={42}>Output list</Text>
    <PdfRow heading columns={outputColumns} cells={outputColumns.map(([label]) => label)} />
    {rider.outputs.map((output) => <PdfRow key={output.id} columns={outputColumns}
      cells={[output.name, outputTypes[output.type], output.notes]} />)}
    {!rider.outputs.length && <Text style={styles.empty}>No output mixes listed.</Text>}
  </>;
}

function RiderPdf({ rider, grid, date, sections }: {
  rider: Rider; grid: boolean; date: string; sections: readonly PdfSection[];
}) {
  const contact = [
    ["Name", rider.technicalContact?.name],
    ["Email", rider.technicalContact?.email],
    ["Phone", rider.technicalContact?.phone],
  ].filter(([, value]) => Boolean(value));
  return <Document title={`${rider.artist} — ${rider.project} technical rider`} author={rider.artist}>
    {sections.map((section, index) => <Page key={section} size="A4" style={styles.page} wrap={section !== "stage"}>
      {index === 0 ? <>
        <Text style={styles.brand}>i/o rider</Text>
        <Text style={styles.title}>{rider.artist}</Text>
        <Text style={styles.project}>{rider.project}</Text>
        <Text style={styles.meta}>{date}  ·  Version 1</Text>
        {contact.length > 0 && <View style={styles.contact} wrap={false}>
          <Text style={styles.contactTitle}>Technical contact</Text>
          <View style={styles.contactFields}>
            {contact.map(([label, value]) => <View key={label} style={styles.contactField}>
              <Text style={styles.contactLabel}>{label}</Text>
              <Text>{value}</Text>
            </View>)}
          </View>
        </View>}
      </> : <Text style={styles.project}>{rider.artist} / {rider.project}</Text>}
      {section === "backline" && <BacklineContent rider={rider} />}
      {section === "stage" && <>
        <Text style={styles.heading}>Stage plot</Text>
        <Text>{rider.stage.width} × {rider.stage.depth} m</Text>
        <StageDiagram rider={rider} grid={grid} />
      </>}
      {section === "channels" && <ChannelContent rider={rider} />}
      <Text style={styles.footer} fixed render={({ pageNumber, totalPages }) =>
        `${pageNumber} / ${totalPages}`} />
    </Page>)}
  </Document>;
}

export function createRiderPdf(rider: Rider, grid: boolean, sections: readonly PdfSection[] = pdfSections.map(({ id }) => id)) {
  if (!sections.length) throw new Error("Choose at least one PDF section.");
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Rome", day: "numeric", month: "short", year: "numeric",
  }).format(new Date());
  return pdf(<RiderPdf rider={rider} grid={grid} date={date} sections={sections} />).toBlob();
}
