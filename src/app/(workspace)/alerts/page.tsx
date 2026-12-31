import type { Metadata } from "next";
import { AlertsClient } from "@/components/domain/alerts-client";

export const metadata: Metadata = { title: "Alerts & Investigations" };

export default function AlertsPage() {
  return <AlertsClient />;
}
