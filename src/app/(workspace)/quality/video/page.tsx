import type { Metadata } from "next";
import { VideoWorkspaceClient } from "@/components/domain/video-workspace-client";

export const metadata: Metadata = { title: "Video Intelligence" };

export default function VideoIntelligencePage() {
  return <VideoWorkspaceClient />;
}
