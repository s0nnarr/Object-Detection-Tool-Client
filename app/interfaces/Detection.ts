export interface Detection {
    class_id: number,
    class_name: string,
    confidence: number;
    bbox: {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    }
}