import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  Lock, 
  Globe2, 
  Cpu,
  TrendingUp,
  ShieldCheck,
  Layers,
  BarChart3,
  Atom,
  Binary,
  Shield
} from 'lucide-react';

/**
 * MissionSection - A szoftver küldetése és céljai
 * 
 * Miért építjük a Kvantom-ot és mi a végső cél
 */
export const MissionSection: React.FC = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Főcím */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <Badge className="mb-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0 px-4 py-1">
            🌍 A világ első kvantum-rezisztens (post-quantum) ERP szoftvere
          </Badge>
          <h2 className="text-4xl font-bold mb-6 text-foreground">
            A küldetésünk
          </h2>
          <p className="text-xl text-muted-foreground">
            Kvantum számítástechnika + vállalatirányítás = a jövő biztonságos alapja
          </p>
        </div>

        {/* Fő küldetés statement */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="bg-gradient-to-br from-purple-900/20 via-card to-blue-900/20 border-purple-500/30">
            <CardContent className="pt-10 pb-10 text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Cpu className="h-8 w-8 text-purple-500 animate-pulse" />
                <span className="text-sm font-mono text-purple-400">QUANTUM READY</span>
              </div>
              <p className="text-2xl md:text-3xl font-semibold text-foreground leading-relaxed">
                "A kvantum számítógépek 5-10 éven belül feltörik a mai titkosításokat.
                <span className="text-purple-400"> Mi már ma védünk ellene.</span>"
              </p>
              <p className="text-lg text-muted-foreground mt-6">
                A Kvantom az első ERP rendszer, ami kvantum-rezisztens kriptográfiával védi az üzleti adataidat.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Három pillér */}
        <div className="max-w-5xl mx-auto mb-20">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            A három pillér, amire építünk
          </h3>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Átláthatóság */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <BarChart3 className="h-8 w-8 text-primary" />
                </div>
                <h4 className="text-xl font-semibold mb-4 text-foreground">Átláthatóság</h4>
                <p className="text-muted-foreground">
                  Minden adat egy helyen. Minden döntés nyomon követhető. 
                  Semmi nincs elrejtve - se a szoftverben, se az üzletben.
                </p>
              </CardContent>
            </Card>

            {/* Biztonság */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                  <ShieldCheck className="h-8 w-8 text-secondary" />
                </div>
                <h4 className="text-xl font-semibold mb-4 text-foreground">Biztonság</h4>
                <p className="text-muted-foreground">
                  Az adataid védjük. Modern titkosítás, jogosultságkezelés, 
                  és olyan biztonsági gyakorlatok, amik nem csak papíron léteznek.
                </p>
              </CardContent>
            </Card>

            {/* Egyszerűség */}
            <Card className="text-center group hover:shadow-lg transition-shadow">
              <CardContent className="pt-8 pb-8">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                  <Zap className="h-8 w-8 text-accent" />
                </div>
                <h4 className="text-xl font-semibold mb-4 text-foreground">Egyszerűség</h4>
                <p className="text-muted-foreground">
                  Komplex problémák, egyszerű megoldások. 
                  Ha 10 kattintás kell valamihez, rosszul csináltuk.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mit akarunk elérni - konkrét célok */}
        <div className="max-w-4xl mx-auto mb-16">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            Konkrét céljaink
          </h3>
          
          <div className="space-y-6">
            <div className="flex items-start gap-4 p-6 rounded-lg bg-card border">
              <div className="p-2 rounded-lg bg-primary/10">
                <Globe2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">
                  Magyar vállalkozások digitalizálása
                </h4>
                <p className="text-muted-foreground">
                  Elsősorban a magyar piacra építjük. Olyan funkciókat, amelyek itt kellenek, 
                  olyan nyelven, amit értenek.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-lg bg-card border">
              <div className="p-2 rounded-lg bg-secondary/10">
                <Layers className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">
                  Egy platform, ami valóban elég
                </h4>
                <p className="text-muted-foreground">
                  HR, pénzügy, készlet, CRM, szerződések - nem 5 különböző szoftver, 
                  hanem egy, ami tényleg együtt működik.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-lg bg-card border">
              <div className="p-2 rounded-lg bg-accent/10">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">
                  Növekedj velünk
                </h4>
                <p className="text-muted-foreground">
                  Ami elég egy 3 fős cégnek, az bírja a 30 fős céget is. 
                  Nem kell újat keresned, ha bővülsz.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-lg bg-gradient-to-r from-purple-900/20 to-blue-900/20 border border-purple-500/30">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <Atom className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">
                  🔬 Kvantum-rezisztens védelem
                </h4>
                <p className="text-muted-foreground">
                  Post-quantum kriptográfia (CRYSTALS-Kyber, CRYSTALS-Dilithium). 
                  NIST által standardizált, az NSA CNSA 2.0 irányelveivel összhangban.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-lg bg-card border">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Binary className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">
                  Jövőálló technológia
                </h4>
                <p className="text-muted-foreground">
                  Modern alapok, rendszeres frissítések. Web3 és kripto opciók azoknak, 
                  akik szeretnék - de nem kötelező.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Záró gondolat */}
        <div className="max-w-3xl mx-auto text-center">
          <Card className="bg-card border-border">
            <CardContent className="pt-8 pb-8">
              <Lock className="h-10 w-10 mx-auto mb-4 text-primary" />
              <p className="text-lg text-muted-foreground">
                <strong className="text-foreground">A lényeg:</strong> Nem akarunk forradalmasítani semmit. 
                Csak azt akarjuk, hogy a céged rendben működjön. 
                És ha ehhez tudunk adni egy eszközt, akkor jók vagyunk.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default MissionSection;
