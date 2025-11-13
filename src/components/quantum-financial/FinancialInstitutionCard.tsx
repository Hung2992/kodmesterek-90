import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Calendar, MapPin, Shield, TrendingUp } from "lucide-react";
import type { FinancialInstitution } from "@/data/financial-institutions-data";

interface FinancialInstitutionCardProps {
  institution: FinancialInstitution;
}

export function FinancialInstitutionCard({ institution }: FinancialInstitutionCardProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'legacy': return 'bg-amber-600';
      case 'modern': return 'bg-blue-600';
      case 'asian-giant': return 'bg-red-600';
      case 'fintech': return 'bg-green-600';
      default: return 'bg-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-700 border-green-500';
      case 'pilot': return 'bg-blue-500/20 text-blue-700 border-blue-500';
      case 'planned': return 'bg-yellow-500/20 text-yellow-700 border-yellow-500';
      case 'inactive': return 'bg-gray-500/20 text-gray-700 border-gray-500';
      default: return 'bg-gray-500/20 text-gray-700 border-gray-500';
    }
  };

  const getSecurityBadge = (level: string) => {
    const isQuantum = level === 'quantum-resistant';
    return (
      <Badge className={isQuantum ? 'bg-purple-600' : 'bg-gray-600'}>
        <Shield className="h-3 w-3 mr-1" />
        {isQuantum ? 'Quantum-Resistant' : level}
      </Badge>
    );
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg ${getTypeColor(institution.type)}`}>
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-base mb-1">{institution.name}</CardTitle>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <div className="flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  {institution.founded}
                </div>
                <div className="flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  {institution.country}
                </div>
              </div>
            </div>
          </div>
          <Badge className={getStatusColor(institution.quantumIntegration.status)}>
            {institution.quantumIntegration.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {institution.assets && (
          <div className="flex items-center text-sm">
            <TrendingUp className="h-4 w-4 mr-2 text-muted-foreground" />
            <span className="font-semibold">{institution.assets}</span>
            <span className="text-muted-foreground ml-1">assets</span>
          </div>
        )}
        
        <div>
          <p className="text-sm text-muted-foreground mb-2">{institution.specialty}</p>
        </div>
        
        <div className="border-t pt-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium">Quantum Integration</span>
            {getSecurityBadge(institution.quantumIntegration.securityLevel)}
          </div>
          
          <div className="flex flex-wrap gap-1.5">
            {institution.quantumIntegration.modules.map((module, idx) => (
              <Badge key={idx} variant="outline" className="text-xs">
                {module}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
