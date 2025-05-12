
import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  FileText, 
  Settings,
  BarChart3,
  Bell,
  ShieldAlert
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarItemProps {
  icon: React.ReactNode;
  text: string;
  active?: boolean;
  hasNotification?: boolean;
  onClick?: () => void;
}

function SidebarItem({ icon, text, active = false, hasNotification = false, onClick }: SidebarItemProps) {
  return (
    <div 
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all hover:bg-blue-50 cursor-pointer",
        active && "bg-blue-50 font-medium text-blue-700"
      )}
      onClick={onClick}
    >
      <div className={cn(
        "flex items-center justify-center",
        active && "text-blue-700"
      )}>
        {icon}
      </div>
      <span>{text}</span>
      {hasNotification && (
        <span className="ml-auto flex h-2 w-2 rounded-full bg-red-500"></span>
      )}
    </div>
  );
}

export function AdminSidebar() {
  return (
    <aside className="hidden lg:flex flex-col border-r border-gray-200 bg-white w-64">
      <div className="p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-blue-600" />
          <div>
            <div className="font-semibold text-gray-800">Admin Panel</div>
            <div className="text-xs text-gray-500">Rendszerfelügyelet</div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-1 flex-col gap-1 p-2">
        <SidebarItem icon={<LayoutDashboard className="h-4 w-4" />} text="Áttekintés" />
        <SidebarItem icon={<Users className="h-4 w-4" />} text="Felhasználók" active />
        <SidebarItem icon={<DollarSign className="h-4 w-4" />} text="Pénzügyek" hasNotification />
        <SidebarItem icon={<FileText className="h-4 w-4" />} text="Szerződések" />
        <SidebarItem icon={<BarChart3 className="h-4 w-4" />} text="Jelentések" />
        <SidebarItem icon={<Bell className="h-4 w-4" />} text="Értesítések" hasNotification />
      </div>
      
      <div className="mt-auto p-2">
        <SidebarItem icon={<Settings className="h-4 w-4" />} text="Beállítások" />
      </div>
    </aside>
  );
}
