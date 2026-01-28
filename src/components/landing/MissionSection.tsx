import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Zap, 
  Lock, 
  Globe2, 
  Cpu,
  TrendingUp,
  ShieldCheck,
  Layers,
  BarChart3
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
          <h2 className="text-4xl font-bold mb-6 text-foreground">
            A küldetésünk
          </h2>
          <p className="text-xl text-muted-foreground">
            Miért létezik a Kvantom és mit akarunk elérni vele
          </p>
        </div>

        {/* Fő küldetés statement */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="bg-gradient-to-br from-primary/10 via-card to-secondary/10 border-primary/20">
            <CardContent className="pt-10 pb-10 text-center">
              <p className="text-2xl md:text-3xl font-semibold text-foreground leading-relaxed">
                "Minden vállalkozásnak jár egy átlátható, biztonságos és 
                <span className="text-primary"> megfizethető</span> cégirányítási rendszer."
              </p>
              <p className="text-lg text-muted-foreground mt-6">
                Nem azért, mert ez a trend. Hanem mert így működik jobban egy cég.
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

            <div className="flex items-start gap-4 p-6 rounded-lg bg-card border">
              <div className="p-2 rounded-lg bg-destructive/10">
                <Cpu className="h-5 w-5 text-destructive" />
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
