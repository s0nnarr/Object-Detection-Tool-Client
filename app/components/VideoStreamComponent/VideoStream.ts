/**
 * VideoStream — singleton wrapper over the Media Devices API.
 *
 * Responsibilities:
 *  - Request camera access via navigator.mediaDevices.getUserMedia()
 *  - Expose the raw MediaStream for attachment to a <video> element
 *  - Capture JPEG frames from the live feed via an offscreen canvas
 */

class VideoStream {
  private static instance: VideoStream | null = null;
  private stream: MediaStream | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;

  private constructor() {
    this.canvas = document.createElement("canvas");
    this.ctx = this.canvas.getContext("2d");
  }

  public static getInstance(): VideoStream {
    if (!VideoStream.instance) {
      VideoStream.instance = new VideoStream();
    }
    return VideoStream.instance;
  }

  /**
   * Requests camera access via the Media Devices API and returns the stream.
   * The caller is responsible for attaching the stream to a <video> element.
   * Subsequent calls return the existing stream without re-requesting.
   */

  async requestStream(
    constraints: MediaStreamConstraints = {
      video: { facingMode: "environment" },
      audio: false,
    }
  ): Promise<MediaStream> {
    if (this.stream) return this.stream;
    this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    return this.stream;
  }

  /**
   * Attaches the active stream to a <video> element and starts playback.
   * Must be called after requestStream().
   */
  async attachToVideo(videoElement: HTMLVideoElement): Promise<void> {
    if (!this.stream) {
      throw new Error("No active stream — call requestStream() first.");
    }
    this.videoElement = videoElement;
    this.videoElement.srcObject = this.stream;
    await this.videoElement.play();
  }

  getStream(): MediaStream | null {
    return this.stream;
  }

  captureFrame(
    width = 640,
    height = 360,
    quality = 0.7
  ): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.videoElement || !this.ctx) {
        resolve(null);
        return;
      }
      this.canvas.width = width;
      this.canvas.height = height;
      this.ctx.drawImage(this.videoElement, 0, 0, width, height);
      this.canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
    });
  }

  stop() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
      this.videoElement = null;
    }
  }

  /**
   * Resets the singleton — call when unmounting the last consumer
   * so a future mount re-initializes cleanly.
   */
  public static reset() {
    VideoStream.instance?.stop();
    VideoStream.instance = null;
  }
}

export default VideoStream;