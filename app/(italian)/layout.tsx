import { SiteLayout, siteMetadata } from "../site-layout";

export const metadata = siteMetadata;

export default function ItalianLayout({ children }: LayoutProps<"/">) {
  return <SiteLayout locale="it">{children}</SiteLayout>;
}
