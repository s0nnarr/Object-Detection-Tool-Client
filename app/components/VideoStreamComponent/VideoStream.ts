class VideoStream {
  
  /* Singleton class for */
  
  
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

  async initialize(
    videoElement: HTMLVideoElement,
    constraints: MediaStreamConstraints = {
      video: {
        // will need to update to forward, but for testing purposes i'm keeping this (using my laptop)
        facingMode: "user",
      },
      audio: false,
    }
  ) {
    if (this.stream) {
      return this.stream;
    }

    this.stream = await navigator.mediaDevices.getUserMedia(
      constraints
    );

    this.videoElement = videoElement;
    this.videoElement.srcObject = this.stream;

    await this.videoElement.play();

    return this.stream;
  }

  getStream(): MediaStream | null {
    return this.stream;
  }

  captureFrame(width = 640, height = 360, quality = 0.7): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.videoElement || !this.ctx) {
        resolve(null);
        return;
      }

      this.canvas.width = width;
      this.canvas.height = height;

      this.ctx.drawImage(
        this.videoElement,
        0,
        0,
        width,
        height
      );

      this.canvas.toBlob(
        (blob) => resolve(blob),
        "image/jpeg",
        quality
      );
    });
  }

  stop() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => {
        track.stop();
      });

      this.stream = null;
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
  }
}

export default VideoStream;