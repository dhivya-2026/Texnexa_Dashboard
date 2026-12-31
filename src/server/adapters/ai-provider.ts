/**
 * Replaceable AI / CV Inference Provider Interface.
 * Separates model invocation from UI, Edge Functions, and human verification records.
 */

export interface InferenceFrameInput {
  frameIndex: number;
  videoTimestampMs: number;
  signedFrameUrl: string;
}

export interface InferenceDetectionResult {
  frameIndex: number;
  videoTimestampMs: number;
  predictedLabel: string;
  confidence: number;
  predictedSeverity: "minor" | "major" | "critical" | "unclassified";
  boundingBox?: {
    x: number;
    y: number;
    w: number;
    h: number;
    coordSpace: "normalized";
  };
}

export interface InferenceBatchResponse {
  modelVersionId: string;
  providerName: string;
  detections: readonly InferenceDetectionResult[];
  limitations: string;
}

export interface AiInferenceProvider {
  readonly providerName: string;
  readonly isConfigured: boolean;
  analyzeFrames(input: {
    modelVersionId: string;
    processCode: string;
    frames: readonly InferenceFrameInput[];
  }): Promise<InferenceBatchResponse>;
}

export class UnconfiguredAiProvider implements AiInferenceProvider {
  readonly providerName = "unconfigured";
  readonly isConfigured = false;

  async analyzeFrames(): Promise<InferenceBatchResponse> {
    throw new Error(
      "AI_PROVIDER_NOT_CONFIGURED: No validated CV inference service is connected.",
    );
  }
}
