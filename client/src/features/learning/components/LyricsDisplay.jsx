import { useRef, useEffect } from 'react';
import { cn } from "@/lib/utils";

const LyricsDisplay = ({ lyrics, currentTime }) => {
    const scrollRef = useRef(null);
    const activeLineRef = useRef(null);

    // Find the current active line index
    const activeIndex = lyrics.findIndex((line, index) => {
        const nextLine = lyrics[index + 1];
        return currentTime >= line.time && (!nextLine || currentTime < nextLine.time);
    });

    useEffect(() => {
        if (activeLineRef.current) {
            activeLineRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [activeIndex]);

    return (
        <div
            className="h-[500px] overflow-y-auto w-full bg-gradient-to-b from-slate-50 to-white p-6 scroll-smooth"
            ref={scrollRef}
            style={{
                scrollbarWidth: 'thin',
                scrollbarColor: '#a855f7 #f1f5f9'
            }}
        >
            <div className="flex flex-col space-y-3">
                {lyrics.map((line, index) => {
                    const isActive = index === activeIndex;
                    const isPast = index < activeIndex;
                    const isComing = index > activeIndex;

                    return (
                        <div
                            key={index}
                            ref={isActive ? activeLineRef : null}
                            className={cn(
                                "px-4 py-3 rounded-xl transition-all duration-500 text-center relative",
                                isActive && "bg-gradient-to-r from-purple-100 to-blue-100 border-2 border-purple-300 shadow-lg scale-105",
                                isPast && "text-slate-400",
                                isComing && "text-slate-600"
                            )}
                        >
                            {isActive && (
                                <div className="absolute -left-2 top-1/2 transform -translate-y-1/2 w-1.5 h-12 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full animate-pulse"></div>
                            )}
                            <p className={cn(
                                "text-lg leading-relaxed transition-all duration-500",
                                isActive && "font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 text-xl",
                                isPast && "opacity-60",
                                isComing && "opacity-80"
                            )}>
                                {line.text}
                            </p>
                            {isActive && (
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400/20 to-blue-400/20 blur-xl -z-10"></div>
                            )}
                        </div>
                    );
                })}
                {lyrics.length === 0 && (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-3xl">📜</span>
                        </div>
                        <p className="text-slate-400 font-medium">No lyrics available</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LyricsDisplay;
