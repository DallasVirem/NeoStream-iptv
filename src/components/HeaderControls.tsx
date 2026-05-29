import React from 'react';
import { Settings, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
export function HeaderControls() {
  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" asChild className="hover:text-primary transition-all rounded-full h-9 w-9">
              <Link to="/settings">
                <Settings className="w-5 h-5" />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent className="bg-background border-border shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-wider">System Settings</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="hover:text-primary transition-all rounded-full h-9 w-9 hidden sm:flex">
              <HelpCircle className="w-5 h-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="bg-background border-border shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-wider">Help & Docs</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="w-px h-4 bg-border mx-1" />
      <ThemeToggle className="relative top-0 right-0 h-9 w-9 rounded-full" />
    </div>
  );
}