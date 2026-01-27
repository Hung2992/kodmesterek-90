import React from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WorkspaceHeader } from './WorkspaceHeader';
import { StatWidget, StatWidgetProps } from './StatWidget';
import { QuickActions, QuickAction } from './QuickActions';
import { NotificationBell, Notification } from './NotificationBell';
import { ExportMenu, ExportFormat } from './ExportMenu';
import { LucideIcon } from 'lucide-react';

export interface WorkspaceTab {
  id: string;
  label: string;
  icon?: LucideIcon;
  content: React.ReactNode;
}

export interface WorkspaceLayoutProps {
  /** Workspace title */
  title: string;
  /** Workspace subtitle/description */
  subtitle: string;
  /** Main icon for the workspace */
  icon: LucideIcon;
  /** Icon color class (e.g., 'text-amber-600') */
  iconColor?: string;
  /** Badge text (e.g., role name) */
  badge?: string;
  /** Badge variant */
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline';
  /** KPI widgets configuration */
  kpis: StatWidgetProps[];
  /** Quick action buttons */
  quickActions: QuickAction[];
  /** Quick actions grid columns */
  quickActionColumns?: 2 | 3 | 4;
  /** Tab panels */
  tabs: WorkspaceTab[];
  /** Default active tab */
  defaultTab?: string;
  /** Notifications list */
  notifications?: Notification[];
  /** Notification handlers */
  onNotificationRead?: (id: string) => void;
  onNotificationDismiss?: (id: string) => void;
  onMarkAllRead?: () => void;
  /** Export handler */
  onExport?: (format: ExportFormat) => Promise<void>;
  /** Available export formats */
  exportFormats?: ExportFormat[];
  /** Additional header actions */
  headerActions?: React.ReactNode;
  /** Additional content before tabs */
  beforeTabs?: React.ReactNode;
  /** Additional content after tabs */
  afterTabs?: React.ReactNode;
  /** Class name for the container */
  className?: string;
}

/**
 * WorkspaceLayout - Unified layout component for all role-based workspaces
 * 
 * Provides consistent structure:
 * - Header with title, badge, notifications, export
 * - KPI stat widgets grid
 * - Quick action buttons
 * - Tabbed content area
 * 
 * @example
 * <WorkspaceLayout
 *   title="Admin Workspace"
 *   subtitle="System administration"
 *   icon={Shield}
 *   kpis={[...]}
 *   quickActions={[...]}
 *   tabs={[...]}
 * />
 */
export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({
  title,
  subtitle,
  icon,
  iconColor,
  badge,
  badgeVariant = 'secondary',
  kpis,
  quickActions,
  quickActionColumns = 4,
  tabs,
  defaultTab,
  notifications = [],
  onNotificationRead,
  onNotificationDismiss,
  onMarkAllRead,
  onExport,
  exportFormats,
  headerActions,
  beforeTabs,
  afterTabs,
  className,
}) => {
  const showNotifications = notifications.length > 0 || onNotificationRead;
  const showExport = !!onExport;

  return (
    <div className={className}>
      {/* Header */}
      <WorkspaceHeader
        title={title}
        subtitle={subtitle}
        icon={icon}
        iconColor={iconColor}
        badge={badge}
        badgeVariant={badgeVariant}
        actions={
          <>
            {showExport && onExport && (
              <ExportMenu onExport={onExport} formats={exportFormats} />
            )}
            {showNotifications && (
              <NotificationBell
                notifications={notifications}
                onMarkRead={onNotificationRead || (() => {})}
                onMarkAllRead={onMarkAllRead || (() => {})}
                onDismiss={onNotificationDismiss || (() => {})}
              />
            )}
            {headerActions}
          </>
        }
      />

      {/* KPI Widgets */}
      {kpis.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {kpis.map((kpi, index) => (
            <StatWidget key={index} {...kpi} />
          ))}
        </div>
      )}

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <div className="mt-6">
          <QuickActions actions={quickActions} columns={quickActionColumns} />
        </div>
      )}

      {/* Before Tabs Content */}
      {beforeTabs && <div className="mt-6">{beforeTabs}</div>}

      {/* Tabbed Content */}
      {tabs.length > 0 && (
        <Tabs defaultValue={defaultTab || tabs[0]?.id} className="mt-6 space-y-4">
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="gap-1.5">
                {tab.icon && <tab.icon className="h-4 w-4" />}
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id}>
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* After Tabs Content */}
      {afterTabs && <div className="mt-6">{afterTabs}</div>}
    </div>
  );
};
