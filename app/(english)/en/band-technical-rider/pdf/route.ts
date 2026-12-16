import { createRiderPdf } from "@/features/rider/export/rider-pdf";
import { englishExampleRider } from "@/app/scheda-tecnica-band/example-rider";

export async function GET() {
  const pdf = await createRiderPdf(englishExampleRider, true);
  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="sample-band-technical-rider.pdf"',
    },
  });
}
