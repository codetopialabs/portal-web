import type { Metadata } from "next";
import { LegalPage } from "@/components/privacy/LegalPage";
import { PRIVACY_SECTIONS } from "@/data/legal";

export const metadata: Metadata = { title: "Privacy policy · Codetopia Community" };

export default function PrivacyPage() {
  return <LegalPage title="Privacy policy" sections={PRIVACY_SECTIONS} />;
}
