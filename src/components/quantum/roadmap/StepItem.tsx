
import React from 'react';
import { Badge } from "@/components/ui/badge";

interface StepItemProps {
  number: number;
  title: string;
  description: string;
  timing: string;
  color: string;
}

export function StepItem({ number, title, description, timing, color }: StepItemProps) {
  const bgColor = `bg-${color}-50`;
  const borderColor = `border-${color}-100`;
  const textColor = `text-${color}-700`;
  const badgeBgColor = `bg-${color}-200`;
  const badgeTextColor = `text-${color}-800`;
  const bgNumberColor = `bg-${color}-700`;
  
  return (
    <div className={`${bgColor} p-4 rounded-lg border ${borderColor}`}>
      <h4 className={`font-medium mb-2 ${textColor} flex items-center`}>
        <span className={`${bgNumberColor} text-white rounded-full w-5 h-5 flex items-center justify-center mr-2 text-xs`}>{number}</span>
        {title}
      </h4>
      <p className="text-sm">
        {description}
      </p>
      <Badge className={`mt-2 ${badgeBgColor} ${badgeTextColor}`}>{timing}</Badge>
    </div>
  );
}
