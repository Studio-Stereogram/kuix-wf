import type { Metadata } from "next";
import { Specimen } from "@/components/examples/Specimen";

export const metadata: Metadata = { title: "KUIX — visual language", robots: { index: false, follow: false } };

export default function Page() {
  return <Specimen />;
}
