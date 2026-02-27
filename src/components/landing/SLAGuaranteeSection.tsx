import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, CheckCircle, AlertTriangle, Banknote } from 'lucide-react';

/**
 * SLAGuaranteeSection - Kvantom Platform Zero-Error SLA garancia
 */
export const SLAGuaranteeSection: React.FC = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-background to-emerald-950/10">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <Badge variant="outline" className="mb-4 border-emerald-500/30 text-emerald-400">
            <Shield className="h-3.5 w-3.5 mr-1" />
            Kvantom · Bank-Grade Garancia
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
            Zero-Error SLA.{' '}
            <span className="text-emerald-400">Ha hiba van, mi fizetünk.</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Banki szintű garancia minden ügyfelünknek. Az admin hibákat ingyen javítjuk, 
            és ha a hiba miattunk keletkezik — teljes kártérítést adunk.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <Card className="border-emerald-500/20 bg-card/80">
            <CardContent className="pt-6 text-center">
              <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold mb-2">Ingyenes hibajavítás</h3>
              <p className="text-sm text-muted-foreground">
                Minden admin és rendszerhiba javítása díjmentes. Nincs rejtett költség.
              </p>
            </CardContent>
          </Card>

          <Card className="border-emerald-500/20 bg-card/80">
            <CardContent className="pt-6 text-center">
              <Banknote className="h-10 w-10 text-emerald-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold mb-2">Kártérítési garancia</h3>
              <p className="text-sm text-muted-foreground">
                Ha a hiba miatt kár keletkezik, a Kvantom Platform fizeti a kompenzációt.
              </p>
            </CardContent>
          </Card>

          <Card className="border-emerald-500/20 bg-card/80">
            <CardContent className="pt-6 text-center">
              <AlertTriangle className="h-10 w-10 text-emerald-400 mx-auto mb-4" />
              <h3 className="text-lg font-bold mb-2">99.9% Uptime</h3>
              <p className="text-sm text-muted-foreground">
                Banki szintű rendelkezésre állás, 24/7 monitoring és azonnali beavatkozás.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-8">
          <p className="text-xs text-muted-foreground/60 font-mono">
            Szerződéses garancia · Strategic Banking Partner · Audit-proof SLA rendszer
          </p>
        </div>
      </div>
    </section>
  );
};

export default SLAGuaranteeSection;
