
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTheme } from '@/styles/theme/ThemeProvider';

interface StepItemProps {
  number: number;
  title: string;
  description: string;
  timing: string;
  color: string;
}

export function StepItem({ number, title, description, timing, color }: StepItemProps) {
  const theme = useTheme();
  
  // Használjuk a cn utility függvényt a Tailwind osztályok dinamikus összeállításához
  const colorClasses = {
    blue: {
      bg: "bg-blue-50",
      border: "border-blue-100",
      text: "text-blue-700",
      badge: "bg-blue-200 text-blue-800",
      number: "bg-blue-700"
    },
    green: {
      bg: "bg-green-50",
      border: "border-green-100",
      text: "text-green-700",
      badge: "bg-green-200 text-green-800",
      number: "bg-green-700"
    },
    purple: {
      bg: "bg-purple-50",
      border: "border-purple-100",
      text: "text-purple-700",
      badge: "bg-purple-200 text-purple-800",
      number: "bg-purple-700"
    },
    amber: {
      bg: "bg-amber-50",
      border: "border-amber-100",
      text: "text-amber-700",
      badge: "bg-amber-200 text-amber-800",
      number: "bg-amber-700"
    },
    red: {
      bg: "bg-red-50",
      border: "border-red-100",
      text: "text-red-700",
      badge: "bg-red-200 text-red-800",
      number: "bg-red-700"
    }
  };
  
  const colorStyle = colorClasses[color as keyof typeof colorClasses] || colorClasses.blue;
  
  // Alkalmazzuk a dizájnrendszer értékeit
  const cardStyles = theme.componentStyles.card;
  const badgeStyles = theme.componentStyles.badge;
  
  return (
    <div className={cn(
      "p-4 rounded-lg border", 
      colorStyle.bg,
      colorStyle.border
    )}>
      <h4 className={cn("font-medium mb-2 flex items-center", colorStyle.text)}>
        <span className={cn(
          "text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs",
          colorStyle.number
        )}>
          {number}
        </span>
        {title}
      </h4>
      <p className="text-sm">
        {description}
      </p>
      <Badge className={cn("mt-2", colorStyle.badge)}>
        {timing}
      </Badge>
    </div>
  );
}
