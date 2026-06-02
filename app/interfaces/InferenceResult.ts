import { Detection } from "./Detection";

export interface InferenceResult {
  type: "inference_result";
  session_id: string;
  frame_id: number;
  latency_ms: number;
  detections: Detection[];
  counts: Record<string, number>;
}
