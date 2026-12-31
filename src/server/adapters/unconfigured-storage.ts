import type {
  ObjectMetadataCheck,
  SignedReadUrl,
  SignedUploadIntent,
  StorageAdapter,
} from "@/server/adapters/storage";

/** Honest fallback used before a Supabase project is provisioned (Stage 2). */
export class UnconfiguredStorageAdapter implements StorageAdapter {
  readonly providerName = "unconfigured";
  readonly isConfigured = false;

  async createSignedUploadIntent(): Promise<SignedUploadIntent> {
    throw new Error("STORAGE_NOT_CONFIGURED: Provision Supabase Storage before issuing upload URLs.");
  }

  async createSignedReadUrl(): Promise<SignedReadUrl> {
    throw new Error("STORAGE_NOT_CONFIGURED: Provision Supabase Storage before issuing read URLs.");
  }

  async verifyObjectExists(): Promise<ObjectMetadataCheck> {
    return { exists: false };
  }

  async deleteObject(): Promise<void> {
    throw new Error("STORAGE_NOT_CONFIGURED: Provision Supabase Storage before deleting objects.");
  }
}
