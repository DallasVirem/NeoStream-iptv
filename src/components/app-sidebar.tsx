import React, { useState, useMemo } from "react";
import { Search, Radio, Heart, Loader2, PlayCircle } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInput,
} from "@/components/ui/sidebar";
import { Channel } from "@shared/types";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api-client";
import { toast } from "sonner";
interface ChannelGuideProps {
  channels: Channel[];
  isLoading?: boolean;
  onSelectChannel?: (channel: Channel) => void;
  activeChannelId?: string;
}
export function ChannelGuide({ channels, isLoading, onSelectChannel, activeChannelId }: ChannelGuideProps): JSX.Element {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const toggleFavorite = useMutation({
    mutationFn: (id: string) => api(`/api/channels/${id}/favorite`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['channels'] });
    }
  });
  const filteredChannels = useMemo(() => {
    return channels.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.groupTitle?.toLowerCase().includes(search.toLowerCase())
    );
  }, [channels, search]);
  const groupedChannels = useMemo(() => {
    const groups: Record<string, Channel[]> = {};
    filteredChannels.forEach(channel => {
      const group = channel.groupTitle || "General";
      if (!groups[group]) groups[group] = [];
      groups[group].push(channel);
    });
    return groups;
  }, [filteredChannels]);
  const favorites = useMemo(() => filteredChannels.filter(c => c.isFavorite), [filteredChannels]);
  return (
    <Sidebar className="border-r border-white/5 glass">
      <SidebarHeader className="p-4 space-y-4">
        <div className="flex items-center gap-2 px-1">
          <div className={cn("h-2 w-2 rounded-full", isLoading ? "bg-retro-pink animate-ping" : "bg-retro-green animate-pulse")} />
          <span className="text-xs font-mono font-bold tracking-[0.2em] uppercase text-muted-foreground">
            Station Finder
          </span>
        </div>
        <div className="relative">
          <SidebarInput
            placeholder="Search signals..."
            className="bg-retro-dark/50 border-primary/20 pl-8 focus:ring-primary focus:border-primary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        </div>
      </SidebarHeader>
      <SidebarContent className="scrollbar-thin scrollbar-thumb-primary/20 overflow-x-hidden">
        {isLoading && (
          <div className="flex flex-col items-center justify-center p-8 space-y-4 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-xs font-mono uppercase tracking-widest">Scanning Waves...</p>
          </div>
        )}
        {!isLoading && channels.length === 0 && (
          <div className="p-8 text-center space-y-4">
            <Radio className="h-12 w-12 mx-auto text-white/10" />
            <p className="text-xs font-mono text-muted-foreground uppercase leading-relaxed">
              No transmission sources found.
            </p>
          </div>
        )}
        {favorites.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-mono text-retro-pink uppercase tracking-widest px-4 py-2 flex items-center gap-2">
              <Heart className="h-3 w-3 fill-retro-pink" /> Priority
            </SidebarGroupLabel>
            <SidebarMenu>
              {favorites.map((channel) => (
                <ChannelItem
                  key={channel.id}
                  channel={channel}
                  isActive={activeChannelId === channel.id}
                  onClick={() => onSelectChannel?.(channel)}
                  onToggleFav={() => toggleFavorite.mutate(channel.id)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
        {Object.entries(groupedChannels).map(([groupName, groupChannels]) => (
          <SidebarGroup key={groupName}>
            <SidebarGroupLabel className="text-xs font-mono text-primary uppercase tracking-widest px-4 py-2 truncate">
              {groupName}
            </SidebarGroupLabel>
            <SidebarMenu>
              {groupChannels.map((channel) => (
                <ChannelItem
                  key={channel.id}
                  channel={channel}
                  isActive={activeChannelId === channel.id}
                  onClick={() => onSelectChannel?.(channel)}
                  onToggleFav={() => toggleFavorite.mutate(channel.id)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
function ChannelItem({ channel, isActive, onClick, onToggleFav }: { channel: Channel, isActive: boolean, onClick: () => void, onToggleFav: () => void }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        onClick={onClick}
        className={cn(
          "group h-14 transition-all duration-200 border-l-2 border-transparent",
          isActive ? "bg-primary/10 border-primary text-primary" : "hover:bg-white/5"
        )}
      >
        <div className="flex items-center justify-between w-full px-1">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className={cn(
              "flex items-center justify-center h-8 w-8 rounded bg-background border transition-colors shrink-0",
              isActive ? "border-primary/50 text-primary shadow-neon-purple" : "border-white/10 group-hover:border-primary/30"
            )}>
              {isActive ? <PlayCircle className="h-4 w-4" /> : <Radio className="h-4 w-4" />}
            </div>
            <div className="flex flex-col overflow-hidden text-left">
              <span className={cn(
                "truncate text-sm font-mono uppercase tracking-tight",
                isActive && "font-bold"
              )}>
                {channel.name}
              </span>
              <span className="text-[10px] text-muted-foreground truncate uppercase font-mono">
                {channel.groupTitle || "General"}
              </span>
            </div>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleFav(); }}
            className="p-2 hover:scale-110 transition-transform"
          >
            <Heart className={cn("h-3 w-3", channel.isFavorite ? "fill-retro-pink text-retro-pink" : "text-muted-foreground/30")} />
          </button>
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}