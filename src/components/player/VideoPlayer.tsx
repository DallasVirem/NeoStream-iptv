import React from 'react';
import ReactPlayer from 'react-player';
import { Maximize, Volume2, Play, Pause } from 'lucide-react';
import { motion } from 'framer-motion';
interface VideoPlayerProps {
  streamUrl: string;
  channelName: string;
}
export function VideoPlayer({ streamUrl, channelName }: VideoPlayerProps) {
  return (
    <div className="group relative w-full aspect-video rounded-lg overflow-hidden border-2 border-primary/20 shadow-neon-purple glass">
      <div className="absolute inset-0 bg-black/40 z-0" />
      <ReactPlayer
        url={streamUrl}
        width="100%"
        height="100%"
        controls
        playing
        style={{ position: 'relative', zIndex: 1 }}
        config={{
          file: {
            attributes: {
              className: 'w-full h-full object-cover',
            },
          },
        }}
      />
      {/* Decorative Overlay */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          key={channelName}
          className="flex items-center gap-3"
        >
          <div className="h-2 w-2 rounded-full bg-retro-green animate-pulse" />
          <h2 className="text-lg font-mono font-bold uppercase tracking-tighter text-primary glitch-text">
            {channelName}
          </h2>
        </motion.div>
      </div>
      <div className="absolute bottom-4 right-4 z-10 pointer-events-none">
        <span className="text-[10px] font-mono text-muted-foreground uppercase opacity-50 tracking-[0.3em]">
          Signal Authenticated // Secure Stream
        </span>
      </div>
    </div>
  );
}