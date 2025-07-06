
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, Shield, Users, CheckCircle, XCircle } from "lucide-react";
import { LicenseForm } from './LicenseForm';
import { LicenseTable } from './LicenseTable';
import { getAllLicenses, LicenseListItem } from '@/lib/license/admin';
import { useToast } from '@/hooks/use-toast';

export const LicenseAdminPanel: React.FC = () => {
  const [licenses, setLicenses] = useState<LicenseListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadLicenses = async () => {
    setIsLoading(true);
    try {
      const data = await getAllLicenses();
      setLicenses(data);
      console.log('📋 Licenses loaded:', data.length);
    } catch (error) {
      toast({
        title: "Hiba",
        description: "Nem sikerült a licencek betöltése.",
        variant: "destructive"
      });
      console.error('❌ Failed to load licenses:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLicenses();
  }, []);

  const handleRefresh = () => {
    loadLicenses();
    toast({
      title: "Frissítve!",
      description: "A licenc lista frissítve lett.",
    });
  };

  const handleLicenseCreated = () => {
    loadLicenses();
  };

  // Statisztikák számítása
  const stats = {
    total: licenses.length,
    valid: licenses.filter(l => l.status === 'valid').length,
    expired: licenses.filter(l => l.status === 'expired').length,
    revoked: licenses.filter(l => l.status === 'invalid').length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-blue-600" />
            Licenc Adminisztráció
          </h1>
          <p className="text-muted-foreground mt-1">
            QBankShield licencek kezelése és felügyelete
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Frissítés
        </Button>
      </div>

      {/* Statisztikák */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Összes licenc</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Érvényes</p>
                <p className="text-2xl font-bold text-green-600">{stats.valid}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-red-600" />
              <div>
                <p className="text-sm text-muted-foreground">Lejárt</p>
                <p className="text-2xl font-bold text-red-600">{stats.expired}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-gray-600" />
              <div>
                <p className="text-sm text-muted-foreground">Visszavont</p>
                <p className="text-2xl font-bold text-gray-600">{stats.revoked}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Új licenc űrlap */}
      <LicenseForm onLicenseCreated={handleLicenseCreated} />

      {/* Licenc táblázat */}
      <Card>
        <CardHeader>
          <CardTitle>Licenc lista</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2">Betöltés...</span>
            </div>
          ) : licenses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Még nincsenek licencek létrehozva.
            </div>
          ) : (
            <LicenseTable licenses={licenses} onRefresh={loadLicenses} />
          )}
        </CardContent>
      </Card>
    </div>
  );
};
