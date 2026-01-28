import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  AlertTriangle, 
  TrendingUp,
  Shield,
  Lock,
  Zap,
  Calendar
} from 'lucide-react';

/**
 * WhyNowSection - Miért most kell lépni?
 * 
 * Board-szintű kvantum-fenyegetés magyarázat
 * Befektetőknek és enterprise döntéshozóknak
 */
export const WhyNowSection: React.FC = () => {
  const timeline = [
    {
      year: "2024",
      title: "Ma",
      description: "A legtöbb vállalat RSA/ECC titkosítást használ",
      status: "current",
      risk: "Alacsony kockázat, de..."
    },
    {
      year: "2025-2027",
      title: "Harvest Now, Decrypt Later",
      description: "Állami szereplők már most gyűjtik a titkosított adatokat",
      status: "warning",
      risk: "Rejtett kockázat"
    },
    {
      year: "2028-2030",
      title: "Cryptographically Relevant Quantum Computer",
      description: "Az első kvantumgépek képesek feltörni a klasszikus titkosítást",
      status: "danger",
      risk: "Kritikus kockázat"
    },
    {
      year: "2030+",
      title: "Post-Quantum Era",
      description: "Csak a felkészült rendszerek maradnak biztonságban",
      status: "future",
      risk: "Aki most lép, védett"
    }
  ];

  return (
    <section id="why-now" className="py-20 bg-gradient-to-b from-background via-purple-950/10 to-background">
      <div className="container mx-auto px-4">
        {/* Főcím */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <Badge className="mb-4 bg-amber-500/20 text-amber-400 border-amber-500/30 px-4 py-1">
            <Clock className="h-4 w-4 mr-2 inline" />
            Időérzékeny döntés
          </Badge>
          <h2 className="text-4xl font-bold mb-6 text-foreground">
            Miért most?
          </h2>
          <p className="text-xl text-muted-foreground">
            A kvantum-fenyegetés nem holnap kezdődik. A "Harvest Now, Decrypt Later" támadások 
            <span className="text-amber-400 font-semibold"> már zajlanak</span>.
          </p>
        </div>

        {/* Board-szintű magyarázat */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="bg-card border-amber-500/30">
            <CardContent className="pt-8 pb-8">
              <div className="flex items-start gap-4 mb-6">
                <AlertTriangle className="h-8 w-8 text-amber-500 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-2">
                    Mit jelent ez a vezetőségnek?
                  </h3>
                  <p className="text-muted-foreground">
                    Az NSA, NIST és az EU kiberbiztonsági ügynökségei (ENISA) egyaránt figyelmeztetnek: 
                    a mai titkosított üzleti adatok — szerződések, pénzügyi tranzakciók, ügyféllisták — 
                    <strong className="text-foreground"> 5-10 éven belül visszafejthetővé válnak</strong> a 
                    kvantumszámítógépek fejlődésével.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mt-8">
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                  <h4 className="font-semibold text-red-400 mb-2 flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Harvest Now, Decrypt Later
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Állami és nem-állami szereplők <strong>már most</strong> gyűjtik a titkosított 
                    hálózati forgalmat. Várnak arra, hogy a kvantumgépek lehetővé tegyék a visszafejtést.
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <h4 className="font-semibold text-green-400 mb-2 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Crypto-Agility
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    A NIST és NSA CNSA 2.0 irányelvek szerint a post-quantum átállást 
                    <strong> 2025-2030 között kell elkezdeni</strong> — nem akkor, amikor már késő.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Idővonal */}
        <div className="max-w-5xl mx-auto mb-16">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            Kvantum-fenyegetés idővonal
          </h3>
          
          <div className="relative">
            {/* Vonal */}
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-green-500 via-amber-500 to-red-500 rounded-full" />
            
            <div className="space-y-8">
              {timeline.map((item, index) => (
                <div key={index} className={`flex items-center gap-8 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}>
                  <div className={`flex-1 ${index % 2 === 0 ? 'text-right' : 'text-left'}`}>
                    <Card className={`inline-block ${
                      item.status === 'current' ? 'border-green-500/50' :
                      item.status === 'warning' ? 'border-amber-500/50' :
                      item.status === 'danger' ? 'border-red-500/50' :
                      'border-purple-500/50'
                    }`}>
                      <CardContent className="pt-4 pb-4 px-6">
                        <Badge variant="outline" className={`mb-2 ${
                          item.status === 'current' ? 'border-green-500/50 text-green-400' :
                          item.status === 'warning' ? 'border-amber-500/50 text-amber-400' :
                          item.status === 'danger' ? 'border-red-500/50 text-red-400' :
                          'border-purple-500/50 text-purple-400'
                        }`}>
                          {item.year}
                        </Badge>
                        <h4 className="font-semibold text-foreground">{item.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                        <p className={`text-xs mt-2 font-medium ${
                          item.status === 'current' ? 'text-green-400' :
                          item.status === 'warning' ? 'text-amber-400' :
                          item.status === 'danger' ? 'text-red-400' :
                          'text-purple-400'
                        }`}>
                          {item.risk}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* Pont */}
                  <div className={`w-4 h-4 rounded-full z-10 ${
                    item.status === 'current' ? 'bg-green-500' :
                    item.status === 'warning' ? 'bg-amber-500' :
                    item.status === 'danger' ? 'bg-red-500' :
                    'bg-purple-500'
                  }`} />
                  
                  <div className="flex-1" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Üzleti hatás */}
        <div className="max-w-4xl mx-auto mb-16">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            Mit kockáztat a vállalat?
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
                  <Lock className="h-6 w-6 text-red-400" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Üzleti titkok</h4>
                <p className="text-sm text-muted-foreground">
                  Szerződések, árazási modellek, stratégiai tervek — mind visszafejthető lesz
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-amber-400" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Pénzügyi adatok</h4>
                <p className="text-sm text-muted-foreground">
                  Tranzakciók, banki kapcsolatok, fizetési információk veszélyben
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-purple-400" />
                </div>
                <h4 className="font-semibold text-foreground mb-2">Compliance</h4>
                <p className="text-sm text-muted-foreground">
                  GDPR, NIS2 és jövőbeli szabályozások megkövetelik a crypto-agility-t
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* CTA */}
        <div className="max-w-3xl mx-auto text-center">
          <Card className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border-purple-500/30">
            <CardContent className="pt-8 pb-8">
              <Zap className="h-10 w-10 mx-auto mb-4 text-purple-400" />
              <h3 className="text-xl font-bold text-foreground mb-4">
                A Kvantom már ma felkészült
              </h3>
              <p className="text-muted-foreground mb-2">
                Nem kell várni a kvantumgépekre. A védelem <strong>klasszikus infrastruktúrán</strong> fut, 
                de <strong>jövőbiztos kriptográfiával</strong>.
              </p>
              <p className="text-sm text-purple-300 mt-4">
                A váltás költsége ma: minimális. A váltás költsége később: exponenciálisan nagyobb.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default WhyNowSection;
