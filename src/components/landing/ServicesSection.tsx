import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Globe, 
  ShoppingCart, 
  Smartphone, 
  Monitor,
  Receipt,
  Building2,
  Database,
  Shield,
  Code2,
  Rocket,
  Atom
} from 'lucide-react';

/**
 * ServicesSection - Minden szoftvertípus amit a Kvantom épít
 * 
 * Tiszta, őszinte felsorolás — nincs kapu, nincs buzzword
 */
export const ServicesSection: React.FC = () => {
  const services = [
    {
      icon: Globe,
      title: "Weboldalak",
      description: "Céges bemutatkozó oldalak, landing page-ek, portfólió oldalak. Gyors, reszponzív, SEO-optimalizált.",
      examples: ["Céges weboldal", "Portfólió", "Blog", "Landing page"],
      color: "text-blue-500",
      bgColor: "bg-blue-500/10"
    },
    {
      icon: ShoppingCart,
      title: "Webshopok",
      description: "Online boltok fizetési integrációval, kosárkezeléssel, készletkövetéssel. Stripe, PayPal támogatás.",
      examples: ["E-commerce", "Digitális termékek", "Előfizetések", "Marketplace"],
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10"
    },
    {
      icon: Monitor,
      title: "Web Applikációk",
      description: "Komplex webes alkalmazások: dashboardok, admin panelek, belső rendszerek, SaaS platformok.",
      examples: ["SaaS platform", "Admin panel", "Dashboard", "Belső eszköz"],
      color: "text-purple-500",
      bgColor: "bg-purple-500/10"
    },
    {
      icon: Smartphone,
      title: "Mobil Appok",
      description: "Progressive Web App (PWA) és cross-platform mobilalkalmazások. Egy kódbázis, minden eszközön.",
      examples: ["PWA", "Cross-platform", "iOS & Android", "Offline-képes"],
      color: "text-orange-500",
      bgColor: "bg-orange-500/10"
    },
    {
      icon: Receipt,
      title: "Számlázó Rendszerek",
      description: "Számlakezelés, fizetéskövetés, pénzügyi riportok. Többvalutás, export funkciókkal.",
      examples: ["Számlázás", "Fizetés követés", "Pénzügyi riport", "Többvalutás"],
      color: "text-green-500",
      bgColor: "bg-green-500/10"
    },
    {
      icon: Building2,
      title: "Vállalatirányítás (ERP)",
      description: "HR, raktár, CRM, logisztika, marketing, szerződések — teljes cégirányítási rendszer modulárisan.",
      examples: ["HR modul", "Készletkezelés", "CRM", "Logisztika"],
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10"
    },
    {
      icon: Database,
      title: "Üzleti Szoftverek",
      description: "Bármilyen egyedi üzleti szoftver: projekt menedzsment, ügyfélkezelés, belső workflow-k.",
      examples: ["Projektkezelő", "Ügyfélportál", "Workflow", "Automatizáció"],
      color: "text-amber-500",
      bgColor: "bg-amber-500/10"
    },
    {
      icon: Shield,
      title: "Biztonsági Rendszerek",
      description: "Kvantum-rezisztens biztonsággal épített rendszerek: jogosultságkezelés, audit, compliance.",
      examples: ["Jogosultságok", "Audit trail", "Compliance", "Titkosítás"],
      color: "text-red-500",
      bgColor: "bg-red-500/10"
    }
  ];

  return (
    <section id="szolgaltatasok" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Főcím */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 mb-6">
            <Atom className="h-4 w-4 text-purple-400" />
            <span className="text-sm font-mono text-purple-300">Kvantum technológia alapú fejlesztés</span>
          </div>
          <h2 className="text-4xl font-bold mb-6 text-foreground">
            Mit fejlesztünk?
          </h2>
          <p className="text-xl text-muted-foreground">
            Mindent. Weboldalaktól a komplex vállalatirányításig — kvantum-rezisztens biztonsággal. 
            Nincs amit ne tudnánk megépíteni.
          </p>
        </div>

        {/* Szolgáltatások grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-16">
          {services.map((service, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all hover:border-primary/30">
              <CardHeader className="pb-3">
                <div className={`p-3 rounded-lg ${service.bgColor} w-fit`}>
                  <service.icon className={`h-6 w-6 ${service.color}`} />
                </div>
                <CardTitle className="text-lg mt-3">{service.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{service.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {service.examples.map((example, eIndex) => (
                    <Badge key={eIndex} variant="secondary" className="text-xs">
                      {example}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Összefoglaló */}
        <div className="max-w-4xl mx-auto">
          <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
            <CardContent className="pt-8 pb-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                    <Code2 className="h-10 w-10 text-white" />
                  </div>
                </div>
                <div className="text-center md:text-left">
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Röviden: bármilyen szoftvert megépítünk
                  </h3>
                  <p className="text-muted-foreground">
                    Ha létezik a világon, meg tudjuk csinálni. Weboldal, webshop, webapp, mobilapp, 
                    számlázó, ERP, CRM, bármi — és mindez kvantum technológia alapú biztonsággal. 
                    Nem ígérünk lehetetlent, de amit vállalunk, azt megcsináljuk.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
