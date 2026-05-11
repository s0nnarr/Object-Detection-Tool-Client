import { useEffect, useRef } from "react";
import VideoStream from "./VideoStream";

export const VideoStreamComponent = () => {
    /*
    Component for displaying and utilizing frames captured by VideoStream's captureFrame method.
    */ 

    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const setup = async () => {

            if (!videoRef.current) return;

            const stream =
                VideoStream.getInstance();

            await stream.initialize(videoRef.current);

            setInterval(async () => {
                const frame = await stream.captureFrame();

                if (frame) {
                console.log(frame);

                // ws.send(frame)
                // will setup once Websockets connection have been implemented.
                }
            }, 100);
        };

        setup();

        return () => {
          VideoStream.getInstance().stop();
        };
    }, []);

    return (
        <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        />
    );
}
    