import { LandingPage, landingMetadata } from "../landing-page";

export const metadata = landingMetadata("it");

export default function Page() {
  return <LandingPage locale="it" />;
}
