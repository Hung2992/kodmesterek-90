
import React from 'react';
import { Bell, MessageSquare, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  return (
    <header className="sticky top-0 z-10 w-full border-b border-nexus-muted/60 bg-nexus/80 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="text-xl font-bold text-nexus-foreground flex items-center">
            <span className="text-nexus-secondary mr-1">N</span>
            <span className="relative">
              EXUS
              <span className="absolute -bottom-1 left-0 h-[2px] w-full bg-gradient-to-r from-nexus-secondary to-nexus-accent"></span>
            </span>
            <span className="ml-2 text-nexus-muted text-sm font-normal">INITIATIVE</span>
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            placeholder="Keresés..."
            className="h-9 w-64 rounded-md border border-input bg-nexus-muted px-9 text-sm"
          />
          <Badge className="absolute right-3 top-1/2 -translate-y-1/2 py-0 px-1.5 h-5 bg-nexus-primary/20 text-nexus-primary hover:bg-nexus-primary/30 font-mono">
            Ctrl+K
          </Badge>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="relative flex h-9 w-9 items-center justify-center rounded-full border border-input bg-nexus-muted text-nexus-foreground hover:bg-nexus-muted/80">
            <Bell className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-nexus-accent text-[10px] text-white">3</span>
          </button>
          
          <button className="relative flex h-9 w-9 items-center justify-center rounded-full border border-input bg-nexus-muted text-nexus-foreground hover:bg-nexus-muted/80">
            <MessageSquare className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-nexus-primary text-[10px] text-white">5</span>
          </button>
          
          <Avatar className="h-9 w-9 border border-input">
            <AvatarImage src="" />
            <AvatarFallback className="text-xs bg-nexus-muted text-nexus-foreground">NK</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
