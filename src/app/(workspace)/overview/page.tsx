import type { Metadata } from "next";
import { ControlTowerClient } from "@/components/domain/control-tower-client";

export const metadata: Metadata = {
  title: "Overview — Manufacturing Control Tower",
};

export default function OverviewPage() {
  return <ControlTowerClient />;
}
