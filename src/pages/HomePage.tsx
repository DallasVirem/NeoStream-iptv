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
      <div className="flex min-h-screen w-full bg-background text-foreground overflow-hidden">
        <ChannelGuide
          channels={channels}
          isLoading={isLoading}
          onSelectChannel={setActiveChannel}
          activeChannelId={activeChannel?.id}
        />
        <SidebarInset className="flex flex-col flex-1 relative bg-transparent">
          <header className="flex items-center justify-between p-4 border-b border-border glass z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:text-primary transition-colors">
                <Menu className="w-5 h-5" />
              </SidebarTrigger>
              <h1 className="text-xl font-display font-bold tracking-tight text-primary flex items-center gap-2">
                <span className="bg-primary/10 p-1 rounded-md">
                  <PlayCircleIcon className="w-5 h-5" />
                </span>
                NeonStream <span className="text-foreground/60 font-medium">IPTV</span>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Dialog open={isAddingPlaylist} onOpenChange={setIsAddingPlaylist}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-2 border-primary/20 hover:border-primary/50">
                    <Plus className="w-4 h-4" /> Add Source
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px] border-border shadow-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-foreground">Add Media Source</DialogTitle>
                  </DialogHeader>
                  <PlaylistInputForm onSuccess={() => setIsAddingPlaylist(false)} />
                </DialogContent>
              </Dialog>
              <HeaderControls />
            </div>
          </header>
          <main className="flex-1 overflow-auto bg-brand-mesh">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                {activeChannel ? (
                  <VideoPlayer
                    streamUrl={activeChannel.streamUrl}
                    channelName={activeChannel.name}
                  />
                ) : (
                  <div className="aspect-video flex items-center justify-center border-2 border-dashed border-border rounded-xl bg-muted/50">
                    <p className="text-muted-foreground font-medium text-sm">
                      {isLoading ? "Searching for signals..." : "Select a channel to begin viewing"}
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 glass p-6 rounded-xl border-border/60">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                      <h2 className="text-xs font-semibold text-primary uppercase tracking-wider">Live Broadcast</h2>
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-2xl font-bold text-foreground">
                        {nowPlaying?.title || activeChannel?.name || 'No Channel Selected'}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed max-w-2xl">
                        {nowPlaying?.description || 'Broadcast details are currently unavailable for this transmission.'}
                      </p>
                    </div>
                  </div>
                  <div className="glass p-6 rounded-xl border-border/60">
                    <h2 className="text-xs font-semibold text-foreground/40 uppercase tracking-wider mb-4">Signal Status</h2>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Source</span>
                        <span className="font-semibold">{activeChannel?.name || "---"}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Category</span>
                        <span className="font-semibold">{activeChannel?.groupTitle || "General"}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Status</span>
                        <span className={activeChannel ? "text-primary font-bold" : "text-muted-foreground"}>
                          {activeChannel ? "CONNECTED" : "OFFLINE"}
                        </span>
                      </div>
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
function PlayCircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
    </svg>
  );
}