import type { Metadata } from "next";
import { LegalPage } from "@/components/privacy/LegalPage";
import { TERMS_SECTIONS } from "@/data/legal";

export const metadata: Metadata = { title: "Terms of service · Codetopia Community" };

export default function TermsPage() {
  return <LegalPage title="Terms of service" sections={TERMS_SECTIONS} />;
}
