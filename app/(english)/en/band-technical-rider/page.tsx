import { ExamplePage, exampleMetadata } from "@/app/scheda-tecnica-band/example-page";

export const metadata = exampleMetadata("en");

export default function Page() {
  return <ExamplePage locale="en" />;
}
