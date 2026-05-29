import React from 'react';
import { Settings } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
export function HeaderControls() {
  return (
    <div className="flex items-center gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="hover:text-retro-cyan transition-all">
              <Settings className="w-5 h-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="glass border-retro-cyan/30">
            <p className="text-xs font-mono uppercase">System Config</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <ThemeToggle className="relative top-0 right-0" />
    </div>
  );
}