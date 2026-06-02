export interface WsException {
    type: "error";
    frame_id: number;
    message: string;
}