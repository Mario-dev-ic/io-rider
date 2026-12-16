import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { ExampleStagePlot } from "./example-stage-plot";
import { BrandMark } from "../brand-mark";
import { ThemeToggle } from "../theme-toggle";
import { editorPath } from "../site-metadata";
import { LanguagePicker } from "../language-picker";
import { localizedMetadata, publicPaths, type PublicLocale } from "../public-locales";
import { englishExampleRider, exampleRider } from "./example-rider";
import styles from "./page.module.css";

const copy = {
  it: {
    title: "Scheda tecnica per band: esempio PDF e stage plot | i/o",
    description: "Un esempio di scheda tecnica per una band di quattro musicisti, con stage plot, lista ingressi, monitor e backline. Scarica il PDF e crea il tuo rider con i/o.",
    home: "Scopri l’editor",
    heading: "Scheda tecnica per band",
    intro: "Un esempio pratico per un quartetto rock, con disposizione sul palco, ingressi numerati, monitor e backline. Scaricalo in PDF o crea la scheda da mandare al fonico.",
    cta: "Crea la tua scheda",
    download: "Scarica l’esempio PDF",
    example: "Esempio di scheda tecnica",
    lineup: "Quartetto rock di esempio · Voce, chitarra, basso e batteria",
    stage: "Palco di riferimento",
    viewpoint: "visto dal pubblico",
    inputs: "Lista ingressi",
    source: "Sorgente",
    stand: "Asta",
    yes: "Sì",
    monitors: "Monitor",
    wedge: "Wedge mono",
    iem: "In-ear stereo",
    artist: "Al seguito",
    venue: "Richiesto al locale",
    venueGear: "Batteria con hardware e sgabello, tre wedge su mix separati.",
  },
  en: {
    title: "Band Technical Rider Example with PDF & Stage Plot | i/o",
    description: "See a technical rider for a four-piece band, with stage plot, input list, monitor mixes and backline. Download the example PDF or build your own rider.",
    home: "Explore the editor",
    heading: "Band technical rider example",
    intro: "A working example for a four-piece rock band, with a stage plot, numbered inputs, monitor mixes and backline. Download the PDF or create a rider for your sound engineer.",
    cta: "Create your rider",
    download: "Download the sample PDF",
    example: "Sample technical rider",
    lineup: "Four-piece rock band · Vocals, guitar, bass and drums",
    stage: "Example stage",
    viewpoint: "viewed from the audience",
    inputs: "Input list",
    source: "Source",
    stand: "Stand",
    yes: "Yes",
    monitors: "Monitors",
    wedge: "Mono wedge",
    iem: "Stereo in-ear",
    artist: "Artist provides",
    venue: "Venue provides",
    venueGear: "Drum kit with hardware and throne, plus three wedges on separate mixes.",
  },
};

export function exampleMetadata(locale: PublicLocale) {
  return localizedMetadata("example", locale, copy[locale].title, copy[locale].description);
}

export function ExamplePage({ locale }: { locale: PublicLocale }) {
  const text = copy[locale];
  const rider = locale === "it" ? exampleRider : englishExampleRider;
  const home = publicPaths.home[locale];
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href={home} className={styles.brand} aria-label="i/o">
          <BrandMark size={34} /><span>i/o</span>
        </Link>
        <div className={styles.headerActions}>
          <ThemeToggle locale={locale} />
          <LanguagePicker locale={locale} page="example" />
          <Link href={home} className={styles.headerLink}><span className="public-nav-label">{text.home} <ArrowRight size={16} aria-hidden="true" /></span></Link>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="example-title">
        <h1 id="example-title">{text.heading}</h1>
        <p>{text.intro}</p>
        <div className={styles.actions}>
          <Link className={styles.primary} href={editorPath}>{text.cta} <ArrowRight size={17} aria-hidden="true" /></Link>
          <a className={styles.secondary} href={`${publicPaths.example[locale]}/pdf`} download>
            <Download size={17} aria-hidden="true" /> {text.download}
          </a>
        </div>
      </section>

      <article className={styles.example} aria-label={text.example}>
        <div className={styles.exampleHeader}>
          <h2>{rider.artist}</h2>
          <p>{text.lineup}</p>
        </div>
        <section className={styles.plot} aria-labelledby="example-plot">
          <h3 id="example-plot">Stage plot</h3>
          <p>{text.stage} {rider.stage.width} × {rider.stage.depth} m, {text.viewpoint}.</p>
          <ExampleStagePlot locale={locale} />
        </section>

        <section className={styles.patch} aria-labelledby="example-inputs">
          <h3 id="example-inputs">{text.inputs}</h3>
          <table className={styles.table}>
            <thead>
              <tr><th scope="col">Ch.</th><th scope="col">{text.source}</th><th scope="col">Mic / DI</th><th scope="col">{text.stand}</th><th scope="col">48 V</th></tr>
            </thead>
            <tbody>{rider.inputs.map((input, index) => <tr key={input.id}>
              <td>{String(index + 1).padStart(2, "0")}</td><td>{input.source}</td><td>{input.micDi}</td>
              <td>{input.stand || "—"}</td><td>{input.phantom ? text.yes : "—"}</td>
            </tr>)}</tbody>
          </table>
        </section>

        <div className={styles.details}>
          <section aria-labelledby="example-monitors">
            <h3 id="example-monitors">{text.monitors}</h3>
            <ul>{rider.outputs.map((output) => <li key={output.id}>
              <strong>{output.name}</strong> <span>· {output.type === "wedge" ? text.wedge : text.iem}</span>
              <p>{output.notes}</p>
            </li>)}</ul>
          </section>
          <section aria-labelledby="example-backline">
            <h3 id="example-backline">Backline</h3>
            <dl>
              <dt>{text.artist}</dt>
              <dd>{rider.backline?.filter(({ section }) => section === "artist").map(({ name }) => name).join(", ")}.</dd>
              <dt>{text.venue}</dt>
              <dd>{text.venueGear}</dd>
            </dl>
            <p>{rider.additionalNotes}</p>
          </section>
        </div>
      </article>
    </main>
  );
}
