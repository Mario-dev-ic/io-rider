import Link from "next/link";
import { ArrowRight, AudioLines, Grid2X2, Package, SlidersHorizontal } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { LanguagePicker } from "./language-picker";
import { localizedMetadata, publicPaths, type PublicLocale } from "./public-locales";
import { ThemeToggle } from "./theme-toggle";
import { editorPath } from "./site-metadata";
import { ExampleStagePlot } from "./scheda-tecnica-band/example-stage-plot";
import styles from "./landing.module.css";

const icons = [Grid2X2, AudioLines, Package, SlidersHorizontal] as const;

const copy = {
  it: {
    title: "Editor di rider tecnico online per band | i/o",
    description: "Crea il tuo rider tecnico con stage plot, input list, monitor e backline. Esporta il PDF e prepara una scena per il tuo mixer digitale.",
    example: "Vedi un rider d’esempio",
    heading: "Il tuo rider tecnico, pronto per il live.",
    intro: "Metti su carta il palco della tua band, dai microfoni ai monitor. Manda al fonico il rider in PDF e prepara una scena di partenza per il mixer.",
    cta: "Crea il tuo rider",
    caption: "Stage plot · band di 4 musicisti",
    features: [
      ["Stage plot", "Posiziona strumenti, microfoni e monitor. Indica le dimensioni del palco e la disposizione della band vista dal pubblico."],
      ["Ingressi e monitor", "Ordina l’input list, indica microfoni, DI e phantom, poi specifica i mix wedge o in-ear."],
      ["Backline e PDF", "Indica cosa porta la band e cosa deve fornire il locale. Aggiungi il contatto tecnico e scegli le sezioni da esportare."],
      ["Scene per il mixer", "Usa la tua input list per preparare una scena di partenza per mixer compatibili, come Behringer X32, WING e Midas M32."],
    ],
    savedHeading: "Riprendi la scheda quando vuoi",
    savedIntro: "Puoi iniziare subito, senza account. Ritrovi le schede salvate in questo browser da",
  },
  en: {
    title: "Technical Rider & Stage Plot Builder for Bands | i/o",
    description: "Build a technical rider with your stage plot, input list, monitors and backline. Export a PDF and create a starter scene for your digital mixer.",
    example: "See a sample rider",
    heading: "Your technical rider, ready for the show.",
    intro: "Lay out your band’s stage, from microphones to monitors. Send the sound engineer a PDF rider and get a head start on the mixer scene.",
    cta: "Create your rider",
    caption: "Stage plot · four-piece band",
    features: [
      ["Stage plot", "Place instruments, microphones and monitors. Set the stage dimensions and show the band’s layout from the audience’s perspective."],
      ["Inputs and monitors", "Put your input list in order, specify microphones, DIs and phantom power, then set up wedge and in-ear mixes."],
      ["Backline and PDF", "List what the band brings and what the venue needs to provide. Add a technical contact and choose which sections to export."],
      ["Mixer scenes", "Use your input list to create a starter scene for compatible consoles, including Behringer X32, WING and Midas M32."],
    ],
    savedHeading: "Pick up where you left off",
    savedIntro: "Start without an account. Find riders saved in this browser under",
  },
};

export function landingMetadata(locale: PublicLocale) {
  return localizedMetadata("home", locale, copy[locale].title, copy[locale].description);
}

export function LandingPage({ locale }: { locale: PublicLocale }) {
  const text = copy[locale];
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href={publicPaths.home[locale]} className={styles.brand} aria-label="i/o">
          <BrandMark size={34} /><span>i/o</span>
        </Link>
        <div className={styles.headerActions}>
          <ThemeToggle locale={locale} />
          <LanguagePicker locale={locale} page="home" />
          <Link href={publicPaths.example[locale]} className={styles.headerLink}>
            <span className="public-nav-label">{text.example} <ArrowRight size={16} aria-hidden="true" /></span>
          </Link>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="editor-title">
        <div>
          <h1 id="editor-title">{text.heading}</h1>
          <p>{text.intro}</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href={editorPath}>{text.cta} <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <figure className={styles.preview}>
          <figcaption>{text.caption}</figcaption>
          <ExampleStagePlot locale={locale} />
        </figure>
      </section>

      <div className={styles.features}>
        {text.features.map(([title, description], index) => {
          const Icon = icons[index];
          return (
            <section key={title}>
              <Icon size={22} aria-hidden="true" />
              <h2>{title}</h2>
              <p>{description}</p>
            </section>
          );
        })}
      </div>

      <section className={styles.landingNote}>
        <h2>{text.savedHeading}</h2>
        <p>{text.savedIntro} <strong lang="en">Saved Projects</strong>.</p>
      </section>
    </main>
  );
}
