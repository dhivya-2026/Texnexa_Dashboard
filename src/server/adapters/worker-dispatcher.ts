/**
 * Provider-Independent Async Media Worker Dispatcher Interface.
 * Allows swapping worker hosts (Cloud Run, Fly, ECS, GPU VM, Modal, Docker)
 * without modifying application code or the Supabase database schema.
 */

export interface JobDispatchRequest {
  jobId: string;
  jobType:
    | "video_probe_and_extract"
    | "frame_cv_inference"
    | "image_cv_inference"
    | "report_export"
    | "sensor_anomaly_batch";
  organisationId: string;
  factoryId: string;
  mediaAssetId?: string;
  idempotencyKey: string;
}

export interface JobDispatchResult {
  accepted: boolean;
  providerName: string;
  externalRef?: string;
  reason?: string;
}

export interface WorkerDispatcher {
  readonly providerName: string;
  readonly isConfigured: boolean;
  dispatch(request: JobDispatchRequest): Promise<JobDispatchResult>;
}

export class UnconfiguredWorkerDispatcher implements WorkerDispatcher {
  readonly providerName = "unconfigured";
  readonly isConfigured = false;

  async dispatch(): Promise<JobDispatchResult> {
    return {
      accepted: false,
      providerName: this.providerName,
      reason: "WORKER_NOT_CONFIGURED: Async FFmpeg/CV worker runtime is not connected yet.",
    };
  }
}
