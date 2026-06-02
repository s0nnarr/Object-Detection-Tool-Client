import { Encoding } from "../service/FramePayload";

export interface IPayload {
    frameId: number;
    width: number;
    height: number;
    encoding: Encoding;
}