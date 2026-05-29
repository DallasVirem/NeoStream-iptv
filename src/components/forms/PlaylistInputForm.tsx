import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Globe, FileUp, Zap, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
const schema = z.object({
  name: z.string().min(2, "Station name required"),
  url: z.string().url("Invalid transmission URL").optional().or(z.literal('')),
});
export function PlaylistInputForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const [fileContent, setFileContent] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setFileContent(event.target?.result as string);
      toast.success("Data Capsule Loaded", { description: file.name });
    };
    reader.readAsText(file);
  };
  const onSubmit = async (data: any) => {
    try {
      await api('/api/playlists', {
        method: 'POST',
        body: JSON.stringify({
          name: data.name,
          url: data.url,
          content: fileContent
        })
      });
      toast.success("Signal Established", {
        description: `${data.name} has been synchronized.`
      });
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      queryClient.invalidateQueries({ queryKey: ['channels'] });
      onSuccess();
    } catch (error: any) {
      toast.error("Transmission Failed", { description: error.message });
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-2">
      <div className="space-y-2">
        <Label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Station Name</Label>
        <Input
          {...register('name')}
          placeholder="e.g. CYBER_NETWORK_ALPHA"
          className="bg-retro-dark/50 border-primary/30 font-mono text-primary focus:ring-primary"
        />
        {errors.name && <p className="text-xs text-retro-pink font-mono">{errors.name.message as string}</p>}
      </div>
      <div className="space-y-2">
        <Label className="text-xs font-mono uppercase tracking-widest text-muted-foreground">M3U Transmission URL</Label>
        <div className="relative">
          <Input
            {...register('url')}
            placeholder="http://iptv.server/playlist.m3u"
            className="bg-retro-dark/50 border-secondary/30 font-mono text-secondary pl-10 focus:ring-secondary"
          />
          <Globe className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        </div>
        {errors.url && <p className="text-xs text-retro-pink font-mono">{errors.url.message as string}</p>}
      </div>
      <div className="pt-4 flex flex-col gap-3">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full btn-retro group"
        >
          {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4 group-hover:animate-pulse" />}
          Synchronize Source
        </Button>
        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5" /></div>
          <div className="relative flex justify-center text-2xs uppercase tracking-widest"><span className="bg-background px-2 text-muted-foreground">Or upload local data</span></div>
        </div>
        <div className="relative">
          <Input
            type="file"
            accept=".m3u,.m3u8"
            onChange={handleFileUpload}
            className="hidden"
            id="m3u-upload"
          />
          <Button
            asChild
            variant="outline"
            className="w-full border-dashed border-white/10 font-mono text-xs uppercase cursor-pointer"
          >
            <label htmlFor="m3u-upload">
              <FileUp className="mr-2 h-4 w-4" />
              {fileContent ? "Capsule Ready" : "Select Data Capsule (.m3u)"}
            </label>
          </Button>
        </div>
      </div>
    </form>
  );
}