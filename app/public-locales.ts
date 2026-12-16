import type { Metadata } from "next";
import { bandRiderExamplePath } from "./site-metadata";

export type PublicLocale = "it" | "en";

export const publicPaths = {
  home: { it: "/", en: "/en" },
  example: { it: bandRiderExamplePath, en: "/en/band-technical-rider" },
} satisfies Record<string, Record<PublicLocale, string>>;

export function localizedMetadata(
  page: keyof typeof publicPaths,
  locale: PublicLocale,
  title: string,
  description: string,
): Metadata {
  const paths = publicPaths[page];
  const url = paths[locale];
  const images = [{
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: locale === "it" ? "i/o, editor di rider tecnico con stage plot" : "i/o technical rider builder with a stage plot",
  }];

  return {
    title,
    description,
    alternates: { canonical: url, languages: { ...paths, "x-default": paths.it } },
    openGraph: {
      type: "website", siteName: "i/o", locale: locale === "it" ? "it_IT" : "en_US",
      alternateLocale: locale === "it" ? "en_US" : "it_IT", url, title, description, images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
