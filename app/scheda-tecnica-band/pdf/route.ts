import { createRiderPdf } from "@/features/rider/export/rider-pdf";
import { exampleRider } from "../example-rider";

export async function GET() {
  const pdf = await createRiderPdf(exampleRider, true);
  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="scheda-tecnica-band-esempio.pdf"',
    },
  });
}
