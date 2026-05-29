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
      <div className="flex min-h-screen w-full bg-background text-foreground overflow-hidden">
        <ChannelGuide
          channels={channelsData?.items ?? []}
          isLoading={isLoading}
        />
        <SidebarInset className={cn("bg-brand-mesh", className)}>
          <div className={container ? "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 lg:py-12" : "h-full"}>
            <div className={cn("h-full", contentClassName)}>{children}</div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
import { cn } from "@/lib/utils";