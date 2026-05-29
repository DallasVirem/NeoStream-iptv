import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, Plus, Database, Tv, Calendar, Settings2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Playlist, EpgSource } from '@shared/types';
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
      toast.success("Media source removed successfully");
    }
  });
  const deleteEpg = useMutation({
    mutationFn: (id: string) => api(`/api/epg-sources/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['epg-sources'] });
      toast.success("EPG data cleared");
    }
  });
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 min-h-screen">
      <header className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <Settings2 className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">System Management</span>
          </div>
          <h1 className="text-4xl font-display font-extrabold tracking-tight text-foreground">
            Media <span className="text-primary">Configuration</span>
          </h1>
        </div>
        <p className="text-muted-foreground text-sm font-medium">
          Manage your playlists and electronic guide sources.
        </p>
      </header>
      <Tabs defaultValue="playlists" className="space-y-8">
        <TabsList className="bg-muted border border-border p-1 h-12 w-full sm:w-auto">
          <TabsTrigger value="playlists" className="px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold">
            <Tv className="w-4 h-4 mr-2" /> Playlists
          </TabsTrigger>
          <TabsTrigger value="epg" className="px-8 h-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold">
            <Database className="w-4 h-4 mr-2" /> EPG Data
          </TabsTrigger>
        </TabsList>
        <TabsContent value="playlists" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {playlists?.items.map((p) => (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} key={p.id}>
                <Card className="hover:shadow-lg transition-shadow border-border/50 overflow-hidden">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-bold truncate">{p.name}</CardTitle>
                    <CardDescription className="text-xs font-medium">Synced on {format(p.createdAt, 'MMM d, yyyy')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg text-sm">
                      <span className="text-muted-foreground font-medium">Channels</span>
                      <span className="text-primary font-bold">{p.channelCount || 0}</span>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="w-full font-semibold"
                      onClick={() => deletePlaylist.mutate(p.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Remove Source
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {playlists?.items.length === 0 && (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl">
                <Tv className="w-12 h-12 mx-auto text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground font-medium">No playlists found. Add one from the dashboard.</p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="epg" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {epgSources?.items.map((e) => (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} key={e.id}>
                <Card className="hover:shadow-lg transition-shadow border-border/50">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg font-bold truncate">{e.name}</CardTitle>
                    <CardDescription className="text-xs font-medium">Synced on {format(e.createdAt, 'MMM d, yyyy')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg text-sm">
                      <span className="text-muted-foreground font-medium">Status</span>
                      <span className="text-green-600 dark:text-green-400 font-bold">READY</span>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="w-full font-semibold"
                      onClick={() => deleteEpg.mutate(e.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Purge Cache
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {epgSources?.items.length === 0 && (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-xl">
                <Database className="w-12 h-12 mx-auto text-muted-foreground/20 mb-4" />
                <p className="text-muted-foreground font-medium">No EPG sources synchronized.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}