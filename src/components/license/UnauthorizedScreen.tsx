
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, Key, AlertCircle } from "lucide-react";

interface UnauthorizedScreenProps {
  onLicenseSubmit?: (token: string) => void;
  isLoading?: boolean;
  error?: string;
}

export const UnauthorizedScreen: React.FC<UnauthorizedScreenProps> = ({
  onLicenseSubmit,
  isLoading = false,
  error
}) => {
  const [licenseToken, setLicenseToken] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (licenseToken.trim() && onLicenseSubmit) {
      onLicenseSubmit(licenseToken.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Licenc szükséges
          </CardTitle>
          <CardDescription className="text-gray-600">
            Ez a prémium funkció érvényes licenc tokennel érhető el.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="license-token" className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                Licenc Token
              </Label>
              <Input
                id="license-token"
                type="text"
                placeholder="Írd be a licenc tokenedet..."
                value={licenseToken}
                onChange={(e) => setLicenseToken(e.target.value)}
                disabled={isLoading}
                className="font-mono text-sm"
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full" 
              disabled={!licenseToken.trim() || isLoading}
            >
              {isLoading ? 'Ellenőrzés...' : 'Licenc aktiválása'}
            </Button>
          </form>

          <div className="text-center space-y-2">
            <p className="text-sm text-gray-500">
              Nincs még licenced?
            </p>
            <Button variant="outline" size="sm" asChild>
              <a href="/admin" className="text-blue-600 hover:text-blue-800">
                Admin felület → Licenc kezelés
              </a>
            </Button>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">
              🔐 Quantum-grade Security
            </h4>
            <p className="text-sm text-blue-700">
              A licenc tokenek kvantum-biztos titkosítással védettek és 
              automatikusan cache-elődnek az offline működéshez.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
