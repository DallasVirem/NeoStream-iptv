import React, { useState } from 'react';
import ReactPlayer from 'react-player';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Loader2 } from 'lucide-react';
interface VideoPlayerProps {
  streamUrl: string;
  channelName: string;
}
export function VideoPlayer({ streamUrl, channelName }: VideoPlayerProps) {
  const [isBuffering, setIsBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="group relative w-full aspect-video rounded-lg overflow-hidden border-2 border-primary/20 shadow-neon-purple glass bg-black">
      <div className="absolute inset-0 bg-black/40 z-0" />
      <ReactPlayer
        url={streamUrl}
        width="100%"
        height="100%"
        controls
        playing
        onBuffer={() => setIsBuffering(true)}
        onBufferEnd={() => setIsBuffering(false)}
        onError={(e) => setError("Signal Interference Detected")}
        style={{ position: 'relative', zIndex: 1 }}
        config={{
          file: {
            attributes: {
              className: 'w-full h-full object-cover',
            },
          },
        }}
      />
      <AnimatePresence>
        {isBuffering && !error && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center bg-retro-dark/60 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <span className="text-xs font-mono uppercase tracking-[0.3em] text-primary animate-pulse">
                Buffering Signal...
              </span>
            </div>
          </motion.div>
        )}
        {error && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-retro-dark/90"
          >
            <div className="flex flex-col items-center gap-4 text-retro-pink">
              <AlertTriangle className="w-12 h-12 animate-bounce" />
              <div className="text-center space-y-2">
                <h3 className="text-xl font-display font-black uppercase tracking-tighter">Signal Lost</h3>
                <p className="text-xs font-mono uppercase opacity-70 tracking-widest">{error}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          key={channelName}
          className="flex items-center gap-3 bg-retro-dark/40 px-3 py-1 rounded backdrop-blur-sm border border-white/5"
        >
          <div className="h-2 w-2 rounded-full bg-retro-green animate-pulse" />
          <h2 className="text-sm font-mono font-bold uppercase tracking-tighter text-primary glitch-text">
            {channelName}
          </h2>
        </motion.div>
      </div>
      <div className="absolute bottom-4 right-4 z-10 pointer-events-none">
        <span className="text-[10px] font-mono text-muted-foreground uppercase opacity-50 tracking-[0.3em]">
          NEONSTREAM // TRANSMISSION SECURE
        </span>
      </div>
    </div>
  );
}