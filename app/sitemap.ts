import type { MetadataRoute } from "next";
import { publicPaths } from "./public-locales";
import { siteUrl } from "./site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(publicPaths).flatMap(({ it, en }) => {
    const languages = {
      it: new URL(it, siteUrl).href,
      en: new URL(en, siteUrl).href,
    };
    return Object.values(languages).map((url) => ({ url, alternates: { languages } }));
  });
}
