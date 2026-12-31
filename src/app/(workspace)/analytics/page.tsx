import type { Metadata } from "next";
import { AnalyticsClient } from "@/components/domain/analytics-client";

export const metadata: Metadata = { title: "Analytics & Reports" };

export default function AnalyticsPage() {
  return <AnalyticsClient />;
}
