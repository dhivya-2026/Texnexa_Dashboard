import type { Metadata } from "next";
import { DataAiClient } from "@/components/domain/data-ai-client";

export const metadata: Metadata = { title: "Data & AI Management" };

export default function DataAiPage() {
  return <DataAiClient />;
}
