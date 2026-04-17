import YouTube from 'react-youtube';
import { useRef, useEffect } from 'react';

const VideoPlayer = ({ videoId, onTimeUpdate, isPlaying, onPlayerReady }) => {
    const playerRef = useRef(null);
    const intervalRef = useRef(null);

    const opts = {
        height: '100%',
        width: '100%',
        playerVars: {
            autoplay: 1,
            controls: 1,
            rel: 0,
            modestbranding: 1,
        },
    };

    const _onReady = (event) => {
        playerRef.current = event.target;
        if (onPlayerReady) onPlayerReady(event.target);
    };

    const _onStateChange = (event) => {
        // 1 = Playing
        if (event.data === 1) {
            startTimer();
        } else {
            stopTimer();
        }
    };

    const startTimer = () => {
        stopTimer();
        intervalRef.current = setInterval(() => {
            if (playerRef.current && onTimeUpdate) {
                const currentTime = playerRef.current.getCurrentTime();
                onTimeUpdate(currentTime);
            }
        }, 100); // Update every 100ms
    };

    const stopTimer = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => stopTimer();
    }, []);

    return (
        <div className="aspect-video w-full rounded-lg overflow-hidden shadow-lg border border-slate-200">
            <YouTube
                videoId={videoId}
                opts={opts}
                onReady={_onReady}
                onStateChange={_onStateChange}
                className="h-full w-full"
            />
        </div>
    );
};

export default VideoPlayer;
