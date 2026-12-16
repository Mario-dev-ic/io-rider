import type { Metadata } from "next";
import Editor from "@/features/rider/editor";

import { editorPath } from "@/app/site-metadata";

export const metadata: Metadata = {
  title: "Technical Rider Editor | i/o",
  alternates: { canonical: editorPath },
  robots: { index: false, follow: true },
};

export default function EditorPage() {
  return <Editor />;
}
