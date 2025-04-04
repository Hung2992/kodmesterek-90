
import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Globe, 
  Users, 
  BarChart2, 
  MessageSquare, 
  FileText, 
  Settings, 
  Shield, 
  Zap
} from 'lucide-react';

interface SidebarItemProps {
  icon: React.ReactNode;
  text: string;
  active?: boolean;
  hasNotification?: boolean;
}

function SidebarItem({ icon, text, active = false, hasNotification = false }: SidebarItemProps) {
  return (
    <div 
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all hover:bg-nexus-muted",
        active && "bg-nexus-muted font-medium text-nexus-secondary"
      )}
    >
      <div className={cn(
        "flex items-center justify-center",
        active && "text-nexus-secondary"
      )}>
        {icon}
      </div>
      <span>{text}</span>
      {hasNotification && (
        <span className="ml-auto flex h-2 w-2 rounded-full bg-nexus-accent"></span>
      )}
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col border-r border-nexus-muted/60 bg-nexus w-64">
      <div className="p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-nexus-primary" />
          <div>
            <div className="font-semibold text-nexus-foreground">Shadow Nexus</div>
            <div className="text-xs text-nexus-foreground/70">Titkos Kezdeményezés</div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-1 flex-col gap-1 p-2">
        <SidebarItem icon={<Globe className="h-4 w-4" />} text="Globális Átekintés" active />
        <SidebarItem icon={<Users className="h-4 w-4" />} text="Csapat" />
        <SidebarItem icon={<Zap className="h-4 w-4" />} text="Műveletek" hasNotification />
        <SidebarItem icon={<BarChart2 className="h-4 w-4" />} text="Elemzések" />
        <SidebarItem icon={<MessageSquare className="h-4 w-4" />} text="Kommunikáció" hasNotification />
        <SidebarItem icon={<FileText className="h-4 w-4" />} text="Dokumentumok" />
      </div>
      
      <div className="mt-auto p-2">
        <SidebarItem icon={<Settings className="h-4 w-4" />} text="Beállítások" />
      </div>
    </aside>
  );
}
