import { z } from "zod";
import type { StorageBucketsConfig } from "@/types/domain";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("TexNexa"),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
  NEXT_PUBLIC_PUBLIC_SITE_URL: z.string().optional().default(""),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional().default(""),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional().default(""),
  NEXT_PUBLIC_SUPABASE_BUCKET_RAW_VIDEOS: z.string().min(1).default("texnexa-raw-videos"),
  NEXT_PUBLIC_SUPABASE_BUCKET_IMAGES: z.string().min(1).default("texnexa-inspection-images"),
  NEXT_PUBLIC_SUPABASE_BUCKET_FRAMES: z.string().min(1).default("texnexa-derived-frames"),
  NEXT_PUBLIC_SUPABASE_BUCKET_EVIDENCE: z.string().min(1).default("texnexa-evidence"),
  NEXT_PUBLIC_SUPABASE_BUCKET_REPORTS: z.string().min(1).default("texnexa-reports"),
  NEXT_PUBLIC_ENABLE_STAGE2_DEMO_LABEL: z.string().optional().default("false"),
  NEXT_PUBLIC_MAX_VIDEO_UPLOAD_BYTES: z.coerce.number().int().positive().default(2147483648),
});

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_PUBLIC_SITE_URL,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_SUPABASE_BUCKET_RAW_VIDEOS: process.env.NEXT_PUBLIC_SUPABASE_BUCKET_RAW_VIDEOS,
  NEXT_PUBLIC_SUPABASE_BUCKET_IMAGES: process.env.NEXT_PUBLIC_SUPABASE_BUCKET_IMAGES,
  NEXT_PUBLIC_SUPABASE_BUCKET_FRAMES: process.env.NEXT_PUBLIC_SUPABASE_BUCKET_FRAMES,
  NEXT_PUBLIC_SUPABASE_BUCKET_EVIDENCE: process.env.NEXT_PUBLIC_SUPABASE_BUCKET_EVIDENCE,
  NEXT_PUBLIC_SUPABASE_BUCKET_REPORTS: process.env.NEXT_PUBLIC_SUPABASE_BUCKET_REPORTS,
  NEXT_PUBLIC_ENABLE_STAGE2_DEMO_LABEL: process.env.NEXT_PUBLIC_ENABLE_STAGE2_DEMO_LABEL,
  NEXT_PUBLIC_MAX_VIDEO_UPLOAD_BYTES: process.env.NEXT_PUBLIC_MAX_VIDEO_UPLOAD_BYTES,
});

export const storageBuckets: StorageBucketsConfig = {
  rawVideos: publicEnv.NEXT_PUBLIC_SUPABASE_BUCKET_RAW_VIDEOS,
  images: publicEnv.NEXT_PUBLIC_SUPABASE_BUCKET_IMAGES,
  frames: publicEnv.NEXT_PUBLIC_SUPABASE_BUCKET_FRAMES,
  evidence: publicEnv.NEXT_PUBLIC_SUPABASE_BUCKET_EVIDENCE,
  reports: publicEnv.NEXT_PUBLIC_SUPABASE_BUCKET_REPORTS,
};

/**
 * True only when both Supabase public URL and anon key are present.
 * Allows Stage 2 shell inspection without crashing or fabricating connectivity.
 */
export function isSupabasePublicConfigured(): boolean {
  return Boolean(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL.trim() &&
      publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY.trim(),
  );
}
