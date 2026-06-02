import { useRef, useCallback, useState } from "react";
import { useVideoStream } from "../../service/UseVideoStream";
import { Detection } from "../../interfaces/Detection";
import { ServerMessage, WsStatus } from "../../service/WebsocketClient";


export interface IVideoStream {
  wsUrl: string;
  sessionId: string;
  captureWidth?: number;
  captureHeight?: number;
  captureQuality?: number;
}



function drawDetections(
  canvas: HTMLCanvasElement,
  detections: Detection[],
  frameWidth: number,
  frameHeight: number
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const scaleX = canvas.width / frameWidth;
  const scaleY = canvas.height / frameHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const det of detections) {
    const { x1, y1, x2, y2 } = det.bbox;
    const sx1 = x1 * scaleX;
    const sy1 = y1 * scaleY;
    const sw = (x2 - x1) * scaleX;
    const sh = (y2 - y1) * scaleY;

    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 2;
    ctx.strokeRect(sx1, sy1, sw, sh);

    const label = `${det.class_name} ${(det.confidence * 100).toFixed(0)}%`;
    ctx.font = "12px monospace";
    const textWidth = ctx.measureText(label).width;

    ctx.fillStyle = "#00ff88";
    ctx.fillRect(sx1, sy1 - 18, textWidth + 8, 18);

    ctx.fillStyle = "#000";
    ctx.fillText(label, sx1 + 4, sy1 - 4);
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function VideoStreamView({wsUrl, sessionId="0", captureWidth = 640, captureHeight = 360, captureQuality = 0.7}: IVideoStream) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [wsStatus, setWsStatus] = useState<WsStatus>("idle");
  const [latency, setLatency] = useState<number | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  const handleMessage = useCallback(
    (msg: ServerMessage) => {
      if (msg.type === "inference_result") {
        setLatency(msg.latency_ms);
        if (overlayRef.current) {
          drawDetections(
            overlayRef.current,
            msg.detections,
            captureWidth,
            captureHeight
          );
        }
      }
    },
    [captureWidth, captureHeight]
  );

  const { start, stop } = useVideoStream(videoRef, {
    wsUrl,
    sessionId,
    onMessage: handleMessage,
    onStatusChange: setWsStatus,
    captureWidth,
    captureHeight,
    captureQuality,
  });

  const handleToggle = async () => {
    if (isStreaming) {
      stop();
      overlayRef.current
        ?.getContext("2d")
        ?.clearRect(0, 0, overlayRef.current.width, overlayRef.current.height);
      setLatency(null);
      setIsStreaming(false);
    } else {
      await start();
      setIsStreaming(true);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
      {/* Video + overlay */}
      <div
        style={{
          position: "relative",
          width: captureWidth,
          height: captureHeight,
          background: "#000",
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <video
          ref={videoRef}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          playsInline
          muted
        />
        <canvas
          ref={overlayRef}
          width={captureWidth}
          height={captureHeight}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Controls / status */}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <button onClick={handleToggle}>
          {isStreaming ? "Stop" : "Start"}
        </button>
        <span style={{ fontSize: 12, color: "#666" }}>
          WS: {wsStatus}
          {latency !== null && ` · ${latency.toFixed(1)} ms`}
        </span>
      </div>
    </div>
  );
}