import React from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { ChannelGuide } from "@/components/app-sidebar";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { Channel } from "@shared/types";
type AppLayoutProps = {
  children: React.ReactNode;
  container?: boolean;
  className?: string;
  contentClassName?: string;
};
export function AppLayout({ children, container = false, className, contentClassName }: AppLayoutProps): JSX.Element {
  const { data: channelsData, isLoading } = useQuery<{ items: Channel[] }>({
    queryKey: ['channels'],
    queryFn: () => api<{ items: Channel[] }>('/api/channels'),
  });
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-retro-dark text-foreground crt-screen overflow-hidden">
        <div className="crt-scanline" />
        <ChannelGuide 
          channels={channelsData?.items ?? []} 
          isLoading={isLoading}
        />
        <SidebarInset className={className}>
          <div className={container ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12" : ""}>
            <div className={contentClassName}>{children}</div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}