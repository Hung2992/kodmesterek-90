import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface StatWidgetProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const variantStyles = {
  default: 'from-slate-500 to-slate-600',
  success: 'from-emerald-500 to-emerald-600',
  warning: 'from-amber-500 to-amber-600',
  danger: 'from-red-500 to-red-600',
  info: 'from-blue-500 to-blue-600',
};

export const StatWidget: React.FC<StatWidgetProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  variant = 'default',
  className,
}) => {
  const TrendIcon = trend 
    ? trend.value > 0 ? TrendingUp 
    : trend.value < 0 ? TrendingDown 
    : Minus
    : null;

  const trendColor = trend
    ? trend.value > 0 ? 'text-emerald-600'
    : trend.value < 0 ? 'text-red-600'
    : 'text-muted-foreground'
    : '';

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-0">
        <div className="flex items-stretch">
          <div className={cn(
            'flex items-center justify-center w-16 bg-gradient-to-br text-white',
            variantStyles[variant]
          )}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {title}
            </p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {trend && TrendIcon && (
              <div className={cn('flex items-center gap-1 text-xs mt-1', trendColor)}>
                <TrendIcon className="h-3 w-3" />
                <span>{Math.abs(trend.value)}% {trend.label}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
