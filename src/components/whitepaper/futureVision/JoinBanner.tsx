
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Globe } from "lucide-react";

export function JoinBanner() {
  return (
    <div className="mt-12 text-center print:mt-8">
      <Badge className="bg-blue-600 text-lg px-4 py-2 print:bg-gray-700">
        <Globe className="h-4 w-4 mr-2" />
        Join the Sovereign Future
      </Badge>
    </div>
  );
}
