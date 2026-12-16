import { LandingPage, landingMetadata } from "../../landing-page";

export const metadata = landingMetadata("en");

export default function Page() {
  return <LandingPage locale="en" />;
}
