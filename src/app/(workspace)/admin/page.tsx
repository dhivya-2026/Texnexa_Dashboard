import type { Metadata } from "next";
import { AdminClient } from "@/components/domain/admin-client";

export const metadata: Metadata = { title: "Administration" };

export default function AdminPage() {
  return <AdminClient />;
}
