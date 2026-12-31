import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  ObjectMetadataCheck,
  SignedReadUrl,
  SignedUploadIntent,
  StorageAdapter,
} from "@/server/adapters/storage";

/**
 * Private Supabase Storage implementation.
 * Instantiate ONLY on trusted server paths AFTER verifying caller RBAC / RLS membership.
 */
export class SupabaseStorageAdapter implements StorageAdapter {
  readonly providerName = "supabase-storage";
  readonly isConfigured = true;

  async createSignedUploadIntent(
    bucket: string,
    objectPath: string,
    expiresInSeconds = 300,
  ): Promise<SignedUploadIntent> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.storage
      .from(bucket)
      .createSignedUploadUrl(objectPath);

    if (error || !data) {
      throw new Error(`Failed to create signed upload URL: ${error?.message ?? "unknown error"}`);
    }

    return {
      bucket,
      objectPath: data.path,
      signedUrl: data.signedUrl,
      token: data.token,
      expiresInSeconds,
    };
  }

  async createSignedReadUrl(
    bucket: string,
    objectPath: string,
    expiresInSeconds = 180,
  ): Promise<SignedReadUrl> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.storage
      .from(bucket)
      .createSignedUrl(objectPath, expiresInSeconds);

    if (error || !data) {
      throw new Error(`Failed to create signed read URL: ${error?.message ?? "unknown error"}`);
    }

    return {
      bucket,
      objectPath,
      signedUrl: data.signedUrl,
      expiresInSeconds,
    };
  }

  async verifyObjectExists(bucket: string, objectPath: string): Promise<ObjectMetadataCheck> {
    const admin = createSupabaseAdminClient();
    const parts = objectPath.split("/");
    const filename = parts.pop() ?? "";
    const folder = parts.join("/");
    const { data, error } = await admin.storage.from(bucket).list(folder, {
      search: filename,
      limit: 5,
    });

    if (error || !data) return { exists: false };
    const match = data.find((item) => item.name === filename);
    if (!match) return { exists: false };

    const meta = (match.metadata ?? {}) as Record<string, unknown>;
    return {
      exists: true,
      sizeBytes: typeof meta.size === "number" ? meta.size : undefined,
      mimeType: typeof meta.mimetype === "string" ? meta.mimetype : undefined,
    };
  }

  async deleteObject(bucket: string, objectPath: string): Promise<void> {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.storage.from(bucket).remove([objectPath]);
    if (error) {
      throw new Error(`Failed to delete object: ${error.message}`);
    }
  }
}
