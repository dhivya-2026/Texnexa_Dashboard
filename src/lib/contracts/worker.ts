import { z } from "zod";

/**
 * Zod contracts for control-plane media upload, async worker callbacks,
 * and decoupled AI/CV inference requests.
 */

export const mediaUploadInitSchema = z.object({
  organisationId: z.string().min(1),
  factoryId: z.string().min(1),
  departmentId: z.string().min(1).optional(),
  processId: z.string().min(1).optional(),
  machineId: z.string().min(1).optional(),
  inspectionSessionId: z.string().min(1).optional(),
  kind: z.enum(["video", "image"]),
  fileName: z.string().min(1).max(255),
  mimeType: z.string().min(3).max(127),
  fileSizeBytes: z.number().int().positive().max(2147483648),
  shift: z.enum(["shift_a", "shift_b", "shift_c", "general", "custom"]).optional(),
  batchOrOrderRef: z.string().max(120).optional(),
  recordedAt: z.string().optional(),
});

export type MediaUploadInitInput = z.infer<typeof mediaUploadInitSchema>;

export const workerDetectionSchema = z.object({
  frameIndex: z.number().int().min(0),
  videoTimestampMs: z.number().int().min(0).optional(),
  predictedLabel: z.string().min(1),
  confidence: z.number().min(0).max(1),
  predictedSeverity: z.enum(["minor", "major", "critical", "unclassified"]).default("unclassified"),
  boundingBox: z
    .object({
      x: z.number().min(0).max(1),
      y: z.number().min(0).max(1),
      w: z.number().min(0).max(1),
      h: z.number().min(0).max(1),
      coordSpace: z.literal("normalized"),
    })
    .optional(),
  evidenceObjectPath: z.string().optional(),
});

export const workerCallbackSchema = z.object({
  idempotencyKey: z.string().min(8).max(128),
  jobId: z.string().min(1),
  workerId: z.string().min(1),
  status: z.enum(["running", "completed", "retry_scheduled", "failed", "dead_letter"]),
  progressPct: z.number().int().min(0).max(100),
  mediaMetadata: z
    .object({
      durationMs: z.number().int().positive().optional(),
      widthPx: z.number().int().positive().optional(),
      heightPx: z.number().int().positive().optional(),
      fps: z.number().positive().optional(),
    })
    .optional(),
  extractedFrames: z
    .array(
      z.object({
        frameIndex: z.number().int().min(0),
        videoTimestampMs: z.number().int().min(0),
        objectPath: z.string().min(1),
        widthPx: z.number().int().positive().optional(),
        heightPx: z.number().int().positive().optional(),
      }),
    )
    .optional(),
  modelVersionId: z.string().optional(),
  detections: z.array(workerDetectionSchema).optional(),
  errorCode: z.string().optional(),
  errorMessage: z.string().optional(),
});

export type WorkerCallbackPayload = z.infer<typeof workerCallbackSchema>;
