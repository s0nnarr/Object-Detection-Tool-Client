import { useEffect, useRef, useCallback } from "react";

import VideoStream from "../components/VideoStreamComponent/VideoStream";
import { WsStatus } from "./WebsocketClient";
import { ServerMessage } from "./WebsocketClient";
import WebSocketClient from "./WebsocketClient";
import { buildFramePayload, ENCODING } from "./FramePayload";

const FRAME_INTERVAL_MS = 1000 / 5; // 5 FPS

export interface UseVideoStreamOptions {
  wsUrl: string;
  sessionId: string;
  onMessage: (msg: ServerMessage) => void;
  onStatusChange?: (status: WsStatus) => void;
  /** MediaStreamConstraints forwarded to getUserMedia. Defaults to rear camera. */
  mediaConstraints?: MediaStreamConstraints;
  captureWidth?: number;
  captureHeight?: number;
  captureQuality?: number;
}

export function useVideoStream(videoRef: React.RefObject<HTMLVideoElement | null>, options: UseVideoStreamOptions) {
  
    const {
    wsUrl,
    sessionId,
    onMessage,
    onStatusChange,
    mediaConstraints,
    captureWidth = 640,
    captureHeight = 360,
    captureQuality = 0.7,
  } = options;

  const wsClientRef = useRef<WebSocketClient | null>(null);
  const loopRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const frameIdRef = useRef<number>(0);
  const isRunningRef = useRef<boolean>(false);

  // ------------------------------------------------------------------
  // Frame loop — respects 5 FPS rate limit
  // ------------------------------------------------------------------
  const scheduleNextFrame = useCallback(() => {
    if (!isRunningRef.current) return;

    const now = performance.now();
    const elapsed = now - lastFrameTimeRef.current;
    const delay = Math.max(0, FRAME_INTERVAL_MS - elapsed);

    loopRef.current = setTimeout(async () => {
      if (!isRunningRef.current) return;

      const blob = await VideoStream.getInstance().captureFrame(
        captureWidth,
        captureHeight,
        captureQuality
      );

      if (blob) {
        frameIdRef.current += 1;

        const payload = await buildFramePayload(blob, {
          frameId: frameIdRef.current,
          width: captureWidth,
          height: captureHeight,
          encoding: ENCODING.JPEG,
        });

        wsClientRef.current?.sendFrame(payload);
        lastFrameTimeRef.current = performance.now();
      }

      scheduleNextFrame();
    }, delay);
  }, [captureWidth, captureHeight, captureQuality]);

  // ------------------------------------------------------------------
  // Start / stop
  // ------------------------------------------------------------------
  const start = useCallback(async () => {
    if (isRunningRef.current || !videoRef.current) return;

    await VideoStream.getInstance().requestStream(mediaConstraints);
    await VideoStream.getInstance().attachToVideo(videoRef.current);

    wsClientRef.current = new WebSocketClient({
      url: wsUrl,
      sessionId,
      onMessage,
      onStatusChange,
    });
    wsClientRef.current.connect();

    // 4. Start frame capture loop
    isRunningRef.current = true;
    lastFrameTimeRef.current = 0;
    scheduleNextFrame();
  }, [wsUrl, sessionId, onMessage, onStatusChange, mediaConstraints, scheduleNextFrame, videoRef]);

  const stop = useCallback(() => {
    isRunningRef.current = false;

    if (loopRef.current !== null) {
      clearTimeout(loopRef.current);
      loopRef.current = null;
    }

    wsClientRef.current?.disconnect();
    wsClientRef.current = null;

    VideoStream.reset();
  }, []);

  // ------------------------------------------------------------------
  // Cleanup on unmount
  // ------------------------------------------------------------------
  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return { start, stop };
}