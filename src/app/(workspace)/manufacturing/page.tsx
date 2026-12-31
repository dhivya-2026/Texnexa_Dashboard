import type { Metadata } from "next";
import { ManufacturingClient } from "@/components/domain/manufacturing-client";

export const metadata: Metadata = { title: "Manufacturing Intelligence" };

export default function ManufacturingPage() {
  return <ManufacturingClient />;
}
