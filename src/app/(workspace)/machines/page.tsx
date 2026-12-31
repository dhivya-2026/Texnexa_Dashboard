import type { Metadata } from "next";
import { MachinesClient } from "@/components/domain/machines-client";

export const metadata: Metadata = { title: "Machine Intelligence" };

export default function MachinesPage() {
  return <MachinesClient />;
}
