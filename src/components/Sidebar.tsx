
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
  Zap,
  Building2,
  Wallet
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarItemProps {
  icon: React.ReactNode;
  text: string;
  to?: string;
  active?: boolean;
  hasNotification?: boolean;
}

function SidebarItem({ icon, text, to, active = false, hasNotification = false }: SidebarItemProps) {
  const content = (
    <>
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
    </>
  );

  const className = cn(
    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all hover:bg-nexus-muted",
    active && "bg-nexus-muted font-medium text-nexus-secondary"
  );

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <div className={className}>
      {content}
    </div>
  );
}

export function Sidebar() {
  const location = useLocation();
  
  return (
    <aside className="hidden lg:flex flex-col border-r border-nexus-muted/60 bg-nexus w-64 fixed h-screen">
      <div className="p-6">
        <Link to="/" className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-nexus-primary" />
          <div>
            <div className="font-semibold text-nexus-foreground">Shadow Nexus</div>
            <div className="text-xs text-nexus-foreground/70">Titkos Kezdeményezés</div>
          </div>
        </Link>
      </div>
      
      <div className="flex flex-1 flex-col gap-1 p-2 overflow-y-auto">
        <SidebarItem icon={<Globe className="h-4 w-4" />} text="Globális Átekintés" to="/" active={location.pathname === '/'} />
        <SidebarItem icon={<Building2 className="h-4 w-4" />} text="Pénzügyi Hierarchia" to="/quantum-financial-hierarchy" active={location.pathname === '/quantum-financial-hierarchy'} />
        <SidebarItem icon={<Wallet className="h-4 w-4" />} text="Pénzügyeim" to="/my-finance" active={location.pathname === '/my-finance'} />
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
