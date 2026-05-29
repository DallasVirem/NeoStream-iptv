import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Menu, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { VideoPlayer } from '@/components/player/VideoPlayer';
import { ChannelGuide } from '@/components/app-sidebar';
import { PlaylistInputForm } from '@/components/forms/PlaylistInputForm';
import { HeaderControls } from '@/components/HeaderControls';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Channel, Program } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { api } from '@/lib/api-client';
export function HomePage() {
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [isAddingPlaylist, setIsAddingPlaylist] = useState(false);
  const { data: channelsData, isLoading } = useQuery<{ items: Channel[] }>({
    queryKey: ['channels'],
    queryFn: () => api<{ items: Channel[] }>('/api/channels'),
  });
  const channels = useMemo(() => channelsData?.items ?? [], [channelsData]);
  const { data: programs } = useQuery<Program[]>({
    queryKey: ['programs', activeChannel?.id],
    queryFn: () => api<Program[]>(`/api/channels/${activeChannel?.id}/programs`),
    enabled: !!activeChannel,
  });
  const nowPlaying = useMemo(() => {
    if (!programs) return null;
    const now = Date.now();
    return programs.find(p => now >= p.start && now <= p.end);
  }, [programs]);
  useEffect(() => {
    if (channels.length > 0 && !activeChannel) {
      setActiveChannel(channels[0]);
    }
  }, [channels, activeChannel]);
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-retro-dark text-foreground crt-screen overflow-hidden">
        <div className="crt-scanline" />
        <ChannelGuide
          channels={channels}
          isLoading={isLoading}
          onSelectChannel={setActiveChannel}
          activeChannelId={activeChannel?.id}
        />
        <SidebarInset className="flex flex-col flex-1 relative bg-transparent">
          <header className="flex items-center justify-between p-4 border-b border-white/5 glass z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:text-primary transition-colors">
                <Menu className="w-5 h-5" />
              </SidebarTrigger>
              <h1 className="text-xl font-display font-black tracking-tighter text-gradient uppercase">
                NeonStream <span className="text-primary">IPTV</span>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Dialog open={isAddingPlaylist} onOpenChange={setIsAddingPlaylist}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="hover:text-primary transition-all">
                    <Plus className="w-5 h-5" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] glass border-primary/20">
                  <DialogHeader>
                    <DialogTitle className="text-gradient uppercase tracking-widest">Add Playlist</DialogTitle>
                  </DialogHeader>
                  <PlaylistInputForm onSuccess={() => setIsAddingPlaylist(false)} />
                </DialogContent>
              </Dialog>
              <HeaderControls />
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-retro-mesh">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {activeChannel ? (
                  <VideoPlayer
                    streamUrl={activeChannel.streamUrl}
                    channelName={activeChannel.name}
                  />
                ) : (
                  <div className="aspect-video flex items-center justify-center border-2 border-dashed border-primary/20 rounded-lg glass">
                    <p className="text-muted-foreground font-mono uppercase tracking-tighter animate-pulse">
                      {isLoading ? "Fetching signals..." : "Select a channel to begin transmission"}
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 glass p-6 rounded-lg border-primary/10">
                    <h2 className="text-sm font-mono text-primary uppercase tracking-widest mb-4">Now Playing</h2>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold">{nowPlaying?.title || activeChannel?.name || 'No Channel Selected'}</h3>
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {nowPlaying?.description || 'No program information available.'}
                      </p>
                    </div>
                  </div>
                  <div className="glass p-6 rounded-lg border-secondary/10">
                    <h2 className="text-sm font-mono text-secondary uppercase tracking-widest mb-4">Signal Metadata</h2>
                    <div className="text-xs font-mono space-y-1">
                      <p>Station: {activeChannel?.name || "---"}</p>
                      <p>Group: {activeChannel?.groupTitle || "General"}</p>
                      <p>Status: <span className={activeChannel ? "text-retro-green" : "text-muted-foreground"}>{activeChannel ? "ONLINE" : "OFFLINE"}</span></p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}