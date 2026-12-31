import type { Metadata } from "next";
import { QualityClient } from "@/components/domain/quality-client";

export const metadata: Metadata = { title: "Quality Intelligence" };

export default function QualityPage() {
  return <QualityClient />;
}
