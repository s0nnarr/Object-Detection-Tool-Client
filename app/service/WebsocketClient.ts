import { ConnectionReady } from "../interfaces/ConnectionReady";
import { Detection } from "../interfaces/Detection";
import { WsException } from "../exceptions/WsExceptions";
import { InferenceResult } from "../interfaces/InferenceResult";
import { WebSocketClientOptions } from "../interfaces/WebsocketClientOptions";
import { IPayload } from "../interfaces/IPayload";


export type ServerMessage = InferenceResult | ConnectionReady | WsException;
export type WsStatus = "idle" | "connecting" | "open" | "closed" | "error";


class WebSocketClient {
  private ws: WebSocket | null = null;
  private options: WebSocketClientOptions;
  private status: WsStatus = "idle";
 
  constructor(options: WebSocketClientOptions) {
    this.options = options;
  }
 
  connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
 
    const url = `${this.options.url}?session_id=${encodeURIComponent(this.options.sessionId)}`;
    this.setStatus("connecting");
    this.ws = new WebSocket(url);
 
    this.ws.onopen = () => {
      this.setStatus("open");
    };
 
    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const msg: ServerMessage = JSON.parse(event.data as string);
        this.options.onMessage(msg);
      } catch {
        // malformed JSON — ignore
      }
    };
 
    this.ws.onerror = (event) => {
      this.setStatus("error");
      this.options.onError?.(event);
    };
 
    this.ws.onclose = () => {
      this.setStatus("closed");
    };
  }
 
  sendFrame(payload: ArrayBuffer) {
    if (this.ws?.readyState !== WebSocket.OPEN) return;
    this.ws.send(payload);
  }
 
  disconnect() {
    this.ws?.close();
    this.ws = null;
  }
 
  getStatus(): WsStatus {
    return this.status;
  }
 
  private setStatus(status: WsStatus) {
    this.status = status;
    this.options.onStatusChange?.(status);
  }
}
 
export default WebSocketClient;
