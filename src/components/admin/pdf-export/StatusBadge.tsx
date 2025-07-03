
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
}

export const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
    case 'generating': return <Clock className="w-4 h-4 text-orange-500 animate-spin" />;
    case 'failed': return <AlertCircle className="w-4 h-4 text-red-500" />;
    default: return <AlertCircle className="w-4 h-4 text-gray-400" />;
  }
};

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  switch (status) {
    case 'completed': 
      return <Badge variant="default" className="bg-green-100 text-green-800">Kész</Badge>;
    case 'generating': 
      return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Generálás</Badge>;
    case 'failed': 
      return <Badge variant="destructive">Hiba</Badge>;
    default: 
      return <Badge variant="outline">Ismeretlen</Badge>;
  }
};
