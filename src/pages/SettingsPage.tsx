import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, Plus, Database, Tv, Calendar } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Playlist, EpgSource, ApiResponse } from '@shared/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { format } from 'date-fns';
export function SettingsPage() {
  const queryClient = useQueryClient();
  const { data: playlists } = useQuery<{ items: Playlist[] }>({
    queryKey: ['playlists'],
    queryFn: () => api<{ items: Playlist[] }>('/api/playlists'),
  });
  const { data: epgSources } = useQuery<{ items: EpgSource[] }>({
    queryKey: ['epg-sources'],
    queryFn: () => api<{ items: EpgSource[] }>('/api/epg-sources'),
  });
  const deletePlaylist = useMutation({
    mutationFn: (id: string) => api(`/api/playlists/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      queryClient.invalidateQueries({ queryKey: ['channels'] });
      toast.success("Station decommissioned");
    }
  });
  const deleteEpg = useMutation({
    mutationFn: (id: string) => api(`/api/epg-sources/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['epg-sources'] });
      toast.success("EPG data purged");
    }
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 min-h-screen">
      <header className="mb-12 space-y-4">
        <h1 className="text-4xl font-display font-black tracking-tighter text-gradient uppercase">
          System <span className="text-primary">Configuration</span>
        </h1>
        <p className="text-muted-foreground font-mono uppercase text-xs tracking-widest">
          Node Status: Operational // Maintenance Mode Active
        </p>
      </header>
      <Tabs defaultValue="playlists" className="space-y-8">
        <TabsList className="bg-retro-dark/50 border border-primary/20 p-1">
          <TabsTrigger value="playlists" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-mono uppercase text-xs">
            <Tv className="w-4 h-4 mr-2" /> Playlists
          </TabsTrigger>
          <TabsTrigger value="epg" className="data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground font-mono uppercase text-xs">
            <Database className="w-4 h-4 mr-2" /> EPG Sources
          </TabsTrigger>
        </TabsList>
        <TabsContent value="playlists" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {playlists?.items.map((p) => (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={p.id}>
                <Card className="glass border-primary/10 overflow-hidden relative group">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-mono uppercase truncate">{p.name}</CardTitle>
                    <CardDescription className="text-xs">Added {format(p.createdAt, 'PPp')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-muted-foreground uppercase">Channels:</span>
                      <span className="text-primary">{p.channelCount || 0}</span>
                    </div>
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      className="w-full text-xs font-mono uppercase"
                      onClick={() => deletePlaylist.mutate(p.id)}
                    >
                      <Trash2 className="w-3 h-3 mr-2" /> Decommission
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="epg" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {epgSources?.items.map((e) => (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={e.id}>
                <Card className="glass border-secondary/10 overflow-hidden relative group">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg font-mono uppercase truncate">{e.name}</CardTitle>
                    <CardDescription className="text-xs">Added {format(e.createdAt, 'PPp')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-muted-foreground uppercase">Status:</span>
                      <span className="text-retro-green">ACTIVE</span>
                    </div>
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      className="w-full text-xs font-mono uppercase"
                      onClick={() => deleteEpg.mutate(e.id)}
                    >
                      <Trash2 className="w-3 h-3 mr-2" /> Purge Cache
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}