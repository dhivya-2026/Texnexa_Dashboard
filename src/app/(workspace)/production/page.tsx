import type { Metadata } from "next";
import { ProductionClient } from "@/components/domain/production-client";

export const metadata: Metadata = { title: "Production Intelligence" };

export default function ProductionPage() {
  return <ProductionClient />;
}
