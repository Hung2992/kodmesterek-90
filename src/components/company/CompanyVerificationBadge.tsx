import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CheckCircle2, Clock, ShieldAlert, ShieldCheck, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type VerificationStatus = 'pending' | 'in_review' | 'verified' | 'rejected';

interface CompanyVerificationBadgeProps {
  status: VerificationStatus | null;
  rejectionReason?: string | null;
  verifiedAt?: string | null;
  className?: string;
  showTooltip?: boolean;
}

const statusConfig: Record<VerificationStatus, {
  label: string;
  icon: typeof CheckCircle2;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
  className: string;
  tooltipText: string;
}> = {
  pending: {
    label: 'Ellenőrzésre vár',
    icon: Clock,
    variant: 'secondary',
    className: 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-700',
    tooltipText: 'A cégadatok ellenőrzésre várnak. Ez általában 1-2 munkanapot vesz igénybe.',
  },
  in_review: {
    label: 'Ellenőrzés alatt',
    icon: ShieldAlert,
    variant: 'secondary',
    className: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-700',
    tooltipText: 'A cégadatokat jelenleg ellenőrizzük. Hamarosan értesítjük az eredményről.',
  },
  verified: {
    label: 'Hitelesítve',
    icon: ShieldCheck,
    variant: 'default',
    className: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700',
    tooltipText: 'A cégadatok sikeresen hitelesítésre kerültek.',
  },
  rejected: {
    label: 'Elutasítva',
    icon: AlertCircle,
    variant: 'destructive',
    className: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700',
    tooltipText: 'A hitelesítési kérelem elutasításra került.',
  },
};

export function CompanyVerificationBadge({
  status,
  rejectionReason,
  verifiedAt,
  className,
  showTooltip = true,
}: CompanyVerificationBadgeProps) {
  const effectiveStatus: VerificationStatus = status || 'pending';
  const config = statusConfig[effectiveStatus];
  const Icon = config.icon;

  const tooltipContent = effectiveStatus === 'rejected' && rejectionReason
    ? `${config.tooltipText}\n\nIndoklás: ${rejectionReason}`
    : effectiveStatus === 'verified' && verifiedAt
    ? `${config.tooltipText}\n\nHitelesítve: ${new Date(verifiedAt).toLocaleDateString('hu-HU')}`
    : config.tooltipText;

  const badge = (
    <Badge
      variant="outline"
      className={cn(config.className, 'flex items-center gap-1.5 font-medium', className)}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </Badge>
  );

  if (!showTooltip) {
    return badge;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {badge}
        </TooltipTrigger>
        <TooltipContent className="max-w-xs whitespace-pre-line">
          {tooltipContent}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Helper function to get verification icon
export function getVerificationIcon(status: VerificationStatus | null) {
  const effectiveStatus: VerificationStatus = status || 'pending';
  return statusConfig[effectiveStatus].icon;
}

// Export for use in StatusBadge patterns
export { statusConfig as verificationStatusConfig };
