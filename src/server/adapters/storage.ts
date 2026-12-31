/**
 * Abstracted Private Object Storage Adapter Interface.
 * Keeps application services decoupled from Supabase Storage or any future S3 provider.
 */

export interface TenantObjectPathInput {
  organisationId: string;
  factoryId: string;
  resourceId: string;
  filename: string;
  subfolder?: "frames" | "evidence" | "reports";
}

export interface SignedUploadIntent {
  bucket: string;
  objectPath: string;
  signedUrl: string;
  token?: string;
  expiresInSeconds: number;
}

export interface SignedReadUrl {
  bucket: string;
  objectPath: string;
  signedUrl: string;
  expiresInSeconds: number;
}

export interface ObjectMetadataCheck {
  exists: boolean;
  sizeBytes?: number;
  mimeType?: string;
}

export interface StorageAdapter {
  readonly providerName: string;
  readonly isConfigured: boolean;
  createSignedUploadIntent(
    bucket: string,
    objectPath: string,
    expiresInSeconds?: number,
  ): Promise<SignedUploadIntent>;
  createSignedReadUrl(
    bucket: string,
    objectPath: string,
    expiresInSeconds?: number,
  ): Promise<SignedReadUrl>;
  verifyObjectExists(bucket: string, objectPath: string): Promise<ObjectMetadataCheck>;
  deleteObject(bucket: string, objectPath: string): Promise<void>;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Sanitizes filenames and enforces canonical `{org_id}/{factory_id}/{resource_id}/...` keys. */
export function buildTenantObjectPath(input: TenantObjectPathInput): string {
  if (!UUID_REGEX.test(input.organisationId)) {
    throw new Error("Invalid organisationId UUID for storage path.");
  }
  if (!UUID_REGEX.test(input.factoryId)) {
    throw new Error("Invalid factoryId UUID for storage path.");
  }
  if (!UUID_REGEX.test(input.resourceId)) {
    throw new Error("Invalid resourceId UUID for storage path.");
  }
  const safeName = input.filename
    .replaceAll("\\", "/")
    .split("/")
    .pop()
    ?.replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, "_")
    .slice(0, 120);

  if (!safeName || safeName === "." || safeName === "_") {
    throw new Error("Invalid sanitized filename.");
  }

  const segment = input.subfolder ? `${input.subfolder}/${safeName}` : safeName;
  return `${input.organisationId}/${input.factoryId}/${input.resourceId}/${segment}`;
}
