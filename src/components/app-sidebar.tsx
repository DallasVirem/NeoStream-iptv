import React, { useState } from "react";
import { Star, Search, Radio, Heart } from "lucide-react";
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
import { MOCK_CHANNELS } from "@shared/mock-data";
import { Channel } from "@shared/types";
import { cn } from "@/lib/utils";
interface ChannelGuideProps {
  onSelectChannel?: (channel: Channel) => void;
  activeChannelId?: string;
}
export function ChannelGuide({ onSelectChannel, activeChannelId }: ChannelGuideProps): JSX.Element {
  const [search, setSearch] = useState("");
  const channels = MOCK_CHANNELS;
  const filteredChannels = channels.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const favorites = filteredChannels.filter(c => c.isFavorite);
  const others = filteredChannels.filter(c => !c.isFavorite);
  return (
    <Sidebar className="border-r border-white/5 glass">
      <SidebarHeader className="p-4 space-y-4">
        <div className="flex items-center gap-2 px-1">
          <div className="h-2 w-2 rounded-full bg-retro-green animate-pulse" />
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
      <SidebarContent className="scrollbar-thin scrollbar-thumb-primary/20">
        {favorites.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-mono text-retro-pink uppercase tracking-widest px-4 py-2">
              Favorites
            </SidebarGroupLabel>
            <SidebarMenu>
              {favorites.map((channel) => (
                <ChannelItem 
                  key={channel.id} 
                  channel={channel} 
                  isActive={activeChannelId === channel.id}
                  onClick={() => onSelectChannel?.(channel)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-mono text-primary uppercase tracking-widest px-4 py-2">
            All Channels
          </SidebarGroupLabel>
          <SidebarMenu>
            {others.map((channel) => (
              <ChannelItem 
                key={channel.id} 
                channel={channel} 
                isActive={activeChannelId === channel.id}
                onClick={() => onSelectChannel?.(channel)}
              />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
function ChannelItem({ channel, isActive, onClick }: { channel: Channel, isActive: boolean, onClick: () => void }) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton 
        onClick={onClick}
        className={cn(
          "group h-12 transition-all duration-200 border-l-2 border-transparent",
          isActive ? "bg-primary/10 border-primary text-primary" : "hover:bg-white/5"
        )}
      >
        <div className="flex items-center justify-between w-full px-1">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className={cn(
              "flex items-center justify-center h-8 w-8 rounded bg-background border transition-colors",
              isActive ? "border-primary/50 text-primary" : "border-white/10 group-hover:border-primary/30"
            )}>
              <Radio className="h-4 w-4" />
            </div>
            <span className="truncate text-sm font-mono uppercase tracking-tight">
              {channel.name}
            </span>
          </div>
          {channel.isFavorite && (
            <Heart className="h-3 w-3 fill-retro-pink text-retro-pink" />
          )}
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}