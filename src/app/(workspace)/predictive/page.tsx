import type { Metadata } from "next";
import { PredictiveClient } from "@/components/domain/predictive-client";

export const metadata: Metadata = { title: "Predictive Intelligence" };

export default function PredictivePage() {
  return <PredictiveClient />;
}
