import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Globe, FileUp, Zap, Loader2, Radio } from 'lucide-react';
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
      toast.success("File Loaded", { description: `${file.name} is ready for sync.` });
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
      toast.success("Signal Synchronized", {
        description: `${data.name} has been added to your guide.`
      });
      queryClient.invalidateQueries({ queryKey: ['playlists'] });
      queryClient.invalidateQueries({ queryKey: ['channels'] });
      onSuccess();
    } catch (error: any) {
      toast.error("Connection Failed", { description: error.message });
    }
  };
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/70">Station Name</Label>
          <Input
            {...register('name')}
            placeholder="e.g. Premium Entertainment"
            className="bg-muted/50 border-border focus:ring-primary h-11"
          />
          {errors.name && <p className="text-[10px] text-destructive font-bold uppercase tracking-tight">{errors.name.message as string}</p>}
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/70">M3U Playlist URL</Label>
          <div className="relative">
            <Input
              {...register('url')}
              placeholder="https://example.com/playlist.m3u"
              className="bg-muted/50 border-border pl-10 focus:ring-primary h-11"
            />
            <Globe className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground/60" />
          </div>
          {errors.url && <p className="text-[10px] text-destructive font-bold uppercase tracking-tight">{errors.url.message as string}</p>}
        </div>
      </div>
      <div className="space-y-4 pt-2">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-11 font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-glow transition-all"
        >
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Radio className="mr-2 h-4 w-4" />
          )}
          Connect Media Source
        </Button>
        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-background px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">
              Alternative
            </span>
          </div>
        </div>
        <div>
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
            className="w-full h-11 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer"
          >
            <label htmlFor="m3u-upload" className="flex items-center justify-center">
              <FileUp className="mr-2 h-4 w-4" />
              {fileContent ? (
                <span className="text-primary">File Attached</span>
              ) : (
                <span className="text-muted-foreground">Upload Local Playlist</span>
              )}
            </label>
          </Button>
        </div>
      </div>
    </form>
  );
}