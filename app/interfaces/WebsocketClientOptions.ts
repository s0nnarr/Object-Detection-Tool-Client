import { ServerMessage } from "../service/WebsocketClient";
import { WsStatus } from "../service/WebsocketClient";

export interface WebSocketClientOptions {
  url: string;
  sessionId: string;
  onMessage: (msg: ServerMessage) => void;
  onStatusChange?: (status: WsStatus) => void;
  onError?: (event: Event) => void;
}
