import "server-only";
import { isSupabasePublicConfigured } from "@/lib/env";
import { UnconfiguredAiProvider, type AiInferenceProvider } from "@/server/adapters/ai-provider";
import type { StorageAdapter } from "@/server/adapters/storage";
import { SupabaseStorageAdapter } from "@/server/adapters/supabase-storage";
import { UnconfiguredStorageAdapter } from "@/server/adapters/unconfigured-storage";
import {
  UnconfiguredWorkerDispatcher,
  type WorkerDispatcher,
} from "@/server/adapters/worker-dispatcher";

/** Resolves storage adapter strictly server-side based on live env configuration. */
export function getStorageAdapter(): StorageAdapter {
  const hasServiceRole = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
  if (isSupabasePublicConfigured() && hasServiceRole) {
    return new SupabaseStorageAdapter();
  }
  return new UnconfiguredStorageAdapter();
}

export function getAiProvider(): AiInferenceProvider {
  return new UnconfiguredAiProvider();
}

export function getWorkerDispatcher(): WorkerDispatcher {
  return new UnconfiguredWorkerDispatcher();
}
