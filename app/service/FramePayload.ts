import { IPayload } from "../interfaces/IPayload";

export const ENCODING = {
  JPEG: 0,
} as const;
 
export type Encoding = (typeof ENCODING)[keyof typeof ENCODING];
 
const HEADER_SIZE = 13; // bytes
 
export interface FrameMeta {
  frameId: number;
  width: number;
  height: number;
  encoding: Encoding;
}
 
/**
 * Serializes frame metadata + JPEG blob into a single ArrayBuffer
 * ready to be sent over WebSocket.
 */

export async function buildFramePayload(
  blob: Blob,
  meta: IPayload
): Promise<ArrayBuffer> {
  const jpegBuffer = await blob.arrayBuffer();
  const imageSize = jpegBuffer.byteLength;
 
  const buffer = new ArrayBuffer(HEADER_SIZE + imageSize);
  const view = new DataView(buffer);
 
  view.setUint32(0, meta.frameId, false);   // big-endian
  view.setUint16(4, meta.width, false);
  view.setUint16(6, meta.height, false);
  view.setUint8(8, meta.encoding);
  view.setUint32(9, imageSize, false);
 
  // copy JPEG bytes after header
  new Uint8Array(buffer, HEADER_SIZE).set(new Uint8Array(jpegBuffer));
 
  return buffer;
}
