import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { XCircle, Shield, ArrowLeft, RefreshCw } from 'lucide-react';

export const LicenseCanceled: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl mx-auto text-center">
        {/* Cancel Header */}
        <div className="mb-8">
          <XCircle className="h-16 w-16 text-orange-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-orange-600 mb-2">
            Vásárlás megszakítva
          </h1>
          <p className="text-muted-foreground">
            A QBank Shield licenc vásárlási folyamat megszakadt.
          </p>
        </div>

        {/* Information Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2">
              <Shield className="h-5 w-5" />
              Mi történt?
            </CardTitle>
            <CardDescription>
              A fizetési folyamat nem fejeződött be sikeresen.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-left">
            <div className="space-y-2">
              <h4 className="font-medium">Lehetséges okok:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>A fizetési folyamatot megszakította</li>
                <li>Hálózati kapcsolat hiba történt</li>
                <li>A bankkártya adatok helytelenül lettek megadva</li>
                <li>Időtúllépés miatt a session lejárt</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Mit tehet most?</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Próbálja meg újra a vásárlást</li>
                <li>Ellenőrizze a bankkártya adatokat</li>
                <li>Győződjön meg róla, hogy stabil internet kapcsolata van</li>
                <li>Ha a probléma továbbra is fennáll, vegye fel velünk a kapcsolatot</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Support Information */}
        <Card className="mb-8 border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-blue-800 mb-2">Segítségre van szüksége?</h3>
            <p className="text-sm text-blue-700 mb-3">
              Ha továbbra is problémákat tapasztal a vásárlás során, 
              kérjük vegye fel velünk a kapcsolatot.
            </p>
            <div className="text-sm text-blue-700">
              <p><strong>Email:</strong> support@qbankshield.com</p>
              <p><strong>Telefon:</strong> +36 1 234 5678</p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg">
            <Link to="/license-purchase">
              <RefreshCw className="mr-2 h-4 w-4" />
              Újra próbálom
            </Link>
          </Button>
          
          <Button asChild variant="outline" size="lg">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Vissza a főoldalra
            </Link>
          </Button>
        </div>

        {/* Additional Info */}
        <div className="mt-8 text-xs text-muted-foreground">
          <p>
            Nem történt pénzügyi tranzakció. A bankkártyája nem lett megterhelve.
          </p>
        </div>
      </div>
    </div>
  );
};