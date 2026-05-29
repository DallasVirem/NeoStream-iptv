import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Globe, FileUp, Zap } from 'lucide-react';
import { toast } from 'sonner';
const schema = z.object({
  name: z.string().min(2, "Station name required"),
  url: z.string().url("Invalid transmission URL").optional().or(z.literal('')),
});
export function PlaylistInputForm({ onSuccess }: { onSuccess: () => void }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });
  const onSubmit = async (data: any) => {
    // Phase 1: Mock action
    console.log("Adding station:", data);
    toast.info("Establishing signal link...", {
      description: `Targeting ${data.name}...`
    });
    setTimeout(() => {
      toast.success("Signal Established", {
        description: `${data.name} has been synchronized.`
      });
      onSuccess();
    }, 1500);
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
          <Zap className="mr-2 h-4 w-4 group-hover:animate-pulse" />
          Synchronize Source
        </Button>
        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5" /></div>
          <div className="relative flex justify-center text-2xs uppercase tracking-widest"><span className="bg-background px-2 text-muted-foreground">Or upload local data</span></div>
        </div>
        <Button 
          type="button" 
          variant="outline" 
          className="w-full border-dashed border-white/10 font-mono text-xs uppercase"
          onClick={() => toast.error("Hardware link required", { description: "Direct file upload available in Phase 2." })}
        >
          <FileUp className="mr-2 h-4 w-4" />
          Select Data Capsule (.m3u)
        </Button>
      </div>
    </form>
  );
}