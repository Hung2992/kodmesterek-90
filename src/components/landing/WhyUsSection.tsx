import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  Shield, 
  Blocks, 
  Brain,
  Lock,
  Users,
  Clock,
  Banknote
} from 'lucide-react';

/**
 * WhyUsSection - Differenciáló blokk
 * 
 * Miért minket válassz 2000 másik szoftverfejlesztő helyett?
 */
export const WhyUsSection: React.FC = () => {
  const differentiators = [
    {
      icon: Shield,
      title: "Post-quantum biztonság",
      description: "NIST standardizált, NSA CNSA 2.0 kompatibilis titkosítás. Nem utólag ráragasztva — az architektúrába építve.",
      badge: "Egyedülálló",
      highlight: true
    },
    {
      icon: Blocks,
      title: "Moduláris architektúra",
      description: "Nem monolit. Amit kérsz, azt kapod — HR, CRM, számlázás, webshop — külön-külön vagy együtt.",
      badge: "Rugalmas"
    },
    {
      icon: Brain,
      title: "AI-vezérelt fejlesztés",
      description: "Gépi tanulás a kódminőségben, automatikus biztonsági ellenőrzések, intelligens ajánlások.",
      badge: "Modern"
    },
    {
      icon: Zap,
      title: "Gyors szállítás",
      description: "MVP 2-4 hét. Nem hónapok. Nem évek. Agilis, iteratív, funkcionális prototípus gyorsan.",
      badge: "Hatékony"
    },
    {
      icon: Lock,
      title: "Beépített jogosultságkezelés",
      description: "19 szerepkör, RBAC/ABAC, audit trail minden művelethez. Enterprise-szintű kontroll alapból.",
      badge: "Enterprise"
    },
    {
      icon: Users,
      title: "Saját backend & infrastruktúra",
      description: "Nem WordPress. Nem no-code. Saját kód, saját szerver, saját kontroll. Az adataid a tiéd maradnak.",
      badge: "Független"
    },
    {
      icon: Clock,
      title: "Zero-trust architektúra",
      description: "Minden kérés hitelesített. Minden adat titkosított. Compliance-ready: GDPR, SOC2, PCI-DSS.",
      badge: "Biztonságos"
    },
    {
      icon: Banknote,
      title: "Megfizethető",
      description: "Enterprise minőség, KKV-barát áron. Nincs rejtett költség, nincs vendor lock-in, bármikor export.",
      badge: "Tisztességes"
    }
  ];

  return (
    <section id="miert-mi" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="text-4xl font-bold mb-6 text-foreground">
            Miért minket?
          </h2>
          <p className="text-xl text-muted-foreground">
            2000 szoftverfejlesztő cég van a piacon. 
            Itt van, miért érdemes velünk dolgozni.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-12">
          {differentiators.map((item, index) => (
            <Card 
              key={index} 
              className={`group hover:shadow-lg transition-all ${
                item.highlight 
                  ? 'border-primary/50 bg-gradient-to-br from-card to-primary/5' 
                  : 'hover:border-primary/30'
              }`}
            >
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-start justify-between">
                  <item.icon className="h-8 w-8 text-primary" />
                  <Badge 
                    variant={item.highlight ? "default" : "secondary"} 
                    className="text-xs"
                  >
                    {item.badge}
                  </Badge>
                </div>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Összehasonlítás */}
        <div className="max-w-3xl mx-auto">
          <Card className="border-muted">
            <CardContent className="pt-6">
              <div className="grid grid-cols-3 gap-4 text-center text-sm">
                <div>
                  <p className="font-semibold text-muted-foreground mb-2">Hagyományos ügynökség</p>
                  <p className="text-muted-foreground">Szép design, gyenge backend</p>
                  <p className="text-muted-foreground">Nincs biztonság</p>
                  <p className="text-muted-foreground">WordPress/no-code</p>
                </div>
                <div className="border-x border-muted px-4">
                  <p className="font-semibold text-primary mb-2">Kvantom</p>
                  <p className="text-foreground font-medium">Full-stack, saját kód</p>
                  <p className="text-foreground font-medium">Post-quantum security</p>
                  <p className="text-foreground font-medium">Enterprise + KKV</p>
                </div>
                <div>
                  <p className="font-semibold text-muted-foreground mb-2">Enterprise tanácsadó</p>
                  <p className="text-muted-foreground">6-12 hónap delivery</p>
                  <p className="text-muted-foreground">Milliós árak</p>
                  <p className="text-muted-foreground">Vendor lock-in</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default WhyUsSection;
