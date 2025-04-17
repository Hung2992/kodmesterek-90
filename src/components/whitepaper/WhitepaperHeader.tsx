
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Shield, Lock } from "lucide-react";

export function WhitepaperHeader() {
  // Format the current date as YYYY-MM-DD
  const formattedDate = new Date().toISOString().split('T')[0];
  
  return (
    <div className="mb-10 print:mb-6">
      <div className="flex items-center justify-center mb-8 print:mb-4">
        <Shield className="h-12 w-12 text-blue-600 mr-4" />
        <h1 className="text-4xl font-bold text-center print:text-3xl">ShadowLayer Protocol</h1>
      </div>
      
      <div className="flex items-center justify-center gap-4 mb-6 print:mb-4">
        <Badge className="bg-purple-600">v1.0.0</Badge>
        <Badge className="bg-blue-600">CONFIDENTIAL</Badge>
        <Badge className="flex items-center gap-1 bg-gray-700">
          <Lock className="h-3 w-3" />
          Restricted
        </Badge>
      </div>
      
      <p className="text-xl text-center text-gray-600 italic print:text-lg">
        Advanced Self-Defense and Integrity Protection for Next-Generation AI Systems
      </p>
      
      <div className="mt-8 mb-10 border-b border-gray-200"></div>
      
      <div className="grid grid-cols-2 gap-8 text-sm text-gray-500 print:text-xs print:gap-4">
        <div>
          <p><strong>Document ID:</strong> SLP-WP-2025-04</p>
          <p><strong>Classification:</strong> Partner/Investor Level</p>
          <p><strong>Author:</strong> Lovable Research Division</p>
        </div>
        <div className="text-right">
          <p><strong>Created:</strong> {formattedDate}</p>
          <p><strong>Version:</strong> 1.0.0</p>
          <p><strong>Status:</strong> Confidential Release</p>
        </div>
      </div>
    </div>
  );
}
