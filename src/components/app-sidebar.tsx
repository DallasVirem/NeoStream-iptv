import React, { useState, useMemo } from "react";
import { Search, Radio, Heart, Loader2, PlayCircle, Signal } from "lucide-react";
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
    <Sidebar className="border-r border-border glass">
      <SidebarHeader className="p-4 space-y-4">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Signal className={cn("h-4 w-4", isLoading ? "text-primary animate-pulse" : "text-primary")} />
            <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground">
              Station Browser
            </span>
          </div>
          {channels.length > 0 && (
            <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {channels.length}
            </span>
          )}
        </div>
        <div className="relative">
          <SidebarInput
            placeholder="Search channels..."
            className="bg-muted/50 border-border pl-9 focus:ring-primary h-9 rounded-lg"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        </div>
      </SidebarHeader>
      <SidebarContent className="scrollbar-thin scrollbar-thumb-primary/10 hover:scrollbar-thumb-primary/20 overflow-x-hidden">
        {isLoading && (
          <div className="flex flex-col items-center justify-center p-12 space-y-4">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Scanning Waves</p>
          </div>
        )}
        {!isLoading && channels.length === 0 && (
          <div className="p-12 text-center space-y-3">
            <Radio className="h-8 w-8 mx-auto text-muted-foreground/20" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase leading-relaxed">
              No Channels Loaded
            </p>
          </div>
        )}
        {favorites.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] font-bold text-primary uppercase tracking-widest px-4 mb-1">
              Pinned Stations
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
            <SidebarGroupLabel className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest px-4 mb-1 truncate">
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
          "group h-12 transition-all duration-200 border-l-4 border-transparent mx-2 rounded-lg my-0.5",
          isActive ? "bg-primary/10 border-primary text-primary" : "hover:bg-muted/80 text-foreground/70"
        )}
      >
        <div className="flex items-center justify-between w-full px-1">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className={cn(
              "flex items-center justify-center h-7 w-7 rounded-md border transition-all shrink-0",
              isActive ? "border-primary/30 bg-primary/20 text-primary" : "border-border bg-background group-hover:border-primary/20"
            )}>
              {isActive ? <PlayCircle className="h-4 w-4" /> : <Radio className="h-3.5 w-3.5" />}
            </div>
            <div className="flex flex-col overflow-hidden text-left">
              <span className={cn(
                "truncate text-xs font-semibold leading-none mb-1",
                isActive && "text-primary"
              )}>
                {channel.name}
              </span>
              <span className="text-[9px] font-bold text-muted-foreground/60 uppercase">
                {channel.groupTitle || "General"}
              </span>
            </div>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onToggleFav(); }}
            className="p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Heart className={cn("h-3.5 w-3.5 transition-colors", channel.isFavorite ? "fill-primary text-primary opacity-100" : "text-muted-foreground/40 hover:text-primary")} />
          </button>
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}