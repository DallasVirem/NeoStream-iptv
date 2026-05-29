import React, { useState } from 'react';
import ReactPlayer from 'react-player';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Loader2, Maximize2, Volume2 } from 'lucide-react';
interface VideoPlayerProps {
  streamUrl: string;
  channelName: string;
}
export function VideoPlayer({ streamUrl, channelName }: VideoPlayerProps) {
  const [isBuffering, setIsBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="group relative w-full aspect-video rounded-2xl overflow-hidden border border-border shadow-2xl bg-black">
      <ReactPlayer
        url={streamUrl}
        width="100%"
        height="100%"
        controls
        playing
        onBuffer={() => setIsBuffering(true)}
        onBufferEnd={() => setIsBuffering(false)}
        onError={() => setError("The signal encountered an issue")}
        style={{ position: 'relative', zIndex: 1 }}
        config={{
          file: {
            attributes: {
              className: 'w-full h-full object-contain',
            },
          },
        }}
      />
      <AnimatePresence>
        {isBuffering && !error && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-md"
          >
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                Stabilizing Signal
              </span>
            </div>
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-background/90"
          >
            <div className="flex flex-col items-center gap-5 text-destructive max-w-sm px-6 text-center">
              <div className="p-4 bg-destructive/10 rounded-full">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-foreground">Media Sync Failed</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{error}</p>
              </div>
              <button 
                onClick={() => window.location.reload()}
                className="text-xs font-bold uppercase tracking-widest text-primary hover:underline"
              >
                Attempt Reconnection
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          key={channelName}
          className="flex items-center gap-3 bg-black/40 px-4 py-2 rounded-full backdrop-blur-md border border-white/10"
        >
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
          <h2 className="text-xs font-bold uppercase tracking-tight text-white">
            {channelName}
          </h2>
        </motion.div>
      </div>
      <div className="absolute bottom-6 right-6 z-10 pointer-events-none opacity-40">
        <span className="text-[9px] font-bold text-white uppercase tracking-[0.3em]">
          Powered by NeonStream Engine
        </span>
      </div>
    </div>
  );
}