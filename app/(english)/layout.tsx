import { SiteLayout, siteMetadata } from "../site-layout";

export const metadata = siteMetadata;

export default function EnglishLayout({ children }: LayoutProps<"/">) {
  return <SiteLayout locale="en">{children}</SiteLayout>;
}
