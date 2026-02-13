import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Heart, 
  Lightbulb, 
  Target, 
  Users, 
  Code2, 
  Shield, 
  Rocket,
  MessageCircle,
  Sparkles,
  AlertTriangle,
  Eye,
  Handshake
} from 'lucide-react';

/**
 * AboutSection - Részletes bemutatkozás
 * 
 * Ez a komponens elmondja:
 * - Kik vagyunk (csapat)
 * - Miért csináljuk (motiváció)
 * - Mit hiszünk (értékek)
 * - Hova tartunk (jövőkép)
 */
export const AboutSection: React.FC = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Főcím */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h2 className="text-4xl font-bold mb-6 text-foreground">
            Kik vagyunk valójában?
          </h2>
          <p className="text-xl text-muted-foreground">
            Kvantum technológia alapú szoftverfejlesztő csapat. Weboldalaktól a komplex vállalatirányításig 
            mindent megépítünk — tisztán, őszintén, kapu nélkül.
          </p>
        </div>

        {/* A történetünk */}
        <div className="max-w-4xl mx-auto mb-20">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                <Heart className="h-7 w-7 text-primary" />
                A kezdet: Egy frusztrációból született ötlet
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-muted-foreground">
              <p className="text-lg">
                Éveken át dolgoztunk különböző cégeknél, fejlesztettünk mindenféle szoftvert: weboldalakat, 
                webshopokat, mobil appokat, számlázó rendszereket, ERP-ket. Láttuk, ahogy a kis vállalkozások 
                küzdenek a szétszórt eszközökkel és a gyenge biztonsággal.
              </p>
              <p className="text-lg">
                Azt mondtuk: <strong className="text-foreground">csináljunk mindent egy helyen, 
                kvantum technológia alapú biztonsággal</strong>. 
                Nem ígérünk csodát, de amit vállalunk, azt megépítjük.
              </p>
              <p className="text-lg">
                Weboldal kell? Megcsináljuk. Webshop? Megcsináljuk. Számlázó? App? ERP? 
                <strong className="text-foreground"> Bármilyen szoftver — megcsináljuk.</strong>
              </p>
              <p className="text-lg font-semibold text-foreground">
                Így született a Kvantom.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Értékeink - nagy kártyák */}
        <div className="max-w-5xl mx-auto mb-20">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            Amiben hiszünk
          </h3>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Őszinteség */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Eye className="h-6 w-6 text-primary" />
                  </div>
                  Radikális őszinteség
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Nem mondunk olyat, ami nem igaz. Ha a szoftver nem tud valamit, 
                  azt elmondjuk - mielőtt megvennéd.
                </p>
                <p className="text-sm">
                  Ezért van a főoldalon "Mit NEM tud" szekció. Mert a becsapás nem üzleti modell.
                </p>
              </CardContent>
            </Card>

            {/* Egyszerűség */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
                    <Lightbulb className="h-6 w-6 text-secondary" />
                  </div>
                  Egyszerűség a bonyolultság helyett
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Nincs tanfolyam. Nincs implementációs projekt. Nincs konzultáns, 
                  aki 3 hónapig ücsörög az irodádban.
                </p>
                <p className="text-sm">
                  Belépsz, használod. Ha nem érted, rosszul csináltuk mi.
                </p>
              </CardContent>
            </Card>

            {/* Tisztelet */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-accent/10 group-hover:bg-accent/20 transition-colors">
                    <Handshake className="h-6 w-6 text-accent" />
                  </div>
                  Partnerség, nem függőség
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Az adataid a tiéd. Bármikor exportálhatod. Nem zárunk be, 
                  nem teszünk függővé.
                </p>
                <p className="text-sm">
                  Ha egyszer elmész, adunk egy CSV-t és szép napot kívánunk.
                </p>
              </CardContent>
            </Card>

            {/* Folyamatos fejlődés */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-destructive/10 group-hover:bg-destructive/20 transition-colors">
                    <Rocket className="h-6 w-6 text-destructive" />
                  </div>
                  Építünk, nem beígérünk
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Ami most nincs, az még nincs. De ha kéred és logikus, megcsináljuk.
                </p>
                <p className="text-sm">
                  Nincs roadmap marketing bullshit. Van backlog és van munka.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* A csapat */}
        <div className="max-w-4xl mx-auto mb-20">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            A csapat
          </h3>
          
          <Card>
            <CardContent className="pt-8 pb-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <Users className="h-16 w-16 text-primary-foreground" />
                  </div>
                </div>
                <div className="text-center md:text-left space-y-4">
                  <p className="text-lg text-muted-foreground">
                    Kis csapat vagyunk. Programozók, akik szeretnek építeni. 
                    Nincs CEO, CFO, CMO - van, aki kódol, és van, aki beszél az ügyfelekkel. 
                    Néha ugyanaz az ember.
                  </p>
                  <p className="text-muted-foreground">
                    Magyarországon dolgozunk, magyar vállalkozásoknak építjük elsősorban. 
                    De bárkinek, aki érti, amit csinálunk.
                  </p>
                  <p className="text-sm text-muted-foreground/80 italic">
                    Ha látnád az irodánkat, nem gondolnád, hogy itt valami nagy dolog készül. 
                    Pedig de.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tapasztalat & Referenciák */}
        <div className="max-w-5xl mx-auto mb-20">
          <h3 className="text-2xl font-bold text-center mb-4 text-foreground">
            Milyen munkát végeztünk eddig?
          </h3>
          <p className="text-center text-muted-foreground mb-10 max-w-2xl mx-auto">
            Nem vagyunk újonnan érkezett startup. Évek tapasztalata van mögöttünk 
            - igazi projektek, valódi problémák, működő megoldások.
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 mb-10">
            {/* Pénzügyi szektor */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  Pénzügyi rendszerek
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Dolgoztunk banki core rendszereken, ahol egyetlen hiba milliókat jelenthet. 
                  Megtanultuk, mit jelent a "production-grade" kód.
                </p>
                <ul className="text-sm space-y-1">
                  <li>• Tranzakció-kezelés, audit logok</li>
                  <li>• Valós idejű egyenleg számítás</li>
                  <li>• PCI-DSS kompatibilis architektúra</li>
                </ul>
              </CardContent>
            </Card>

            {/* ERP integráció */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
                    <Code2 className="h-6 w-6 text-secondary" />
                  </div>
                  ERP és integrációk
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Láttunk belülről SAP-ot, Oracle-t, Microsoft Dynamics-ot. 
                  Tudjuk, mi működik bennük - és mi nem.
                </p>
                <ul className="text-sm space-y-1">
                  <li>• Raktár és készletkezelés automatizálás</li>
                  <li>• HR modul fejlesztések</li>
                  <li>• Custom API integrációk</li>
                </ul>
              </CardContent>
            </Card>

            {/* Startup/Scale-up */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-accent/10 group-hover:bg-accent/20 transition-colors">
                    <Rocket className="h-6 w-6 text-accent" />
                  </div>
                  Startup és Scale-up projektek
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Építettünk 0-ról olyan termékeket, amik ma több ezer felhasználót szolgálnak ki. 
                  Tudjuk, hogyan kell gyorsan, de stabilan építeni.
                </p>
                <ul className="text-sm space-y-1">
                  <li>• SaaS platform fejlesztés</li>
                  <li>• Skálázható backend architektúra</li>
                  <li>• Real-time funkciók (chat, notifikáció)</li>
                </ul>
              </CardContent>
            </Card>

            {/* Biztonság */}
            <Card className="group hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-destructive/10 group-hover:bg-destructive/20 transition-colors">
                    <Target className="h-6 w-6 text-destructive" />
                  </div>
                  Biztonságkritikus rendszerek
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground space-y-3">
                <p>
                  Jogosultságkezelés, audit, megfelelőség - nem ismeretlen terület. 
                  Ezért épült bele a Kvantomba is elsődleges szempontként.
                </p>
                <ul className="text-sm space-y-1">
                  <li>• RBAC és ABAC jogosultságkezelés</li>
                  <li>• GDPR-kompatibilis adatkezelés</li>
                  <li>• Teljes audit trail minden művelethez</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Legnagyobb kihívások */}
          <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
            <CardHeader>
              <CardTitle className="text-center text-xl">
                A legnagyobb próbatételek, amiket megoldottunk
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-primary">50K+</div>
                  <p className="text-sm text-muted-foreground">
                    tranzakció percenként egy pénzügyi rendszerben - valós idejű feldolgozással
                  </p>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-secondary">6 hónap</div>
                  <p className="text-sm text-muted-foreground">
                    alatt teljes ERP migráció legacy rendszerről - adatvesztés nélkül
                  </p>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold text-accent">99.9%</div>
                  <p className="text-sm text-muted-foreground">
                    uptime kritikus üzleti rendszereken - proaktív monitoringgal
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Miért csináljuk */}
        <div className="max-w-4xl mx-auto mb-20">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            A "miért" - ami motivál minket
          </h3>
          
          <div className="grid gap-6">
            <Card className="bg-card/50">
              <CardContent className="pt-6 flex items-start gap-4">
                <Sparkles className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Mert láttuk, milyen amikor nem működik
                  </h4>
                  <p className="text-muted-foreground">
                    Voltunk olyan cégeknél, ahol a HR Excel táblázatban követte a szabadságokat. 
                    Ahol a szerződéseket emailben küldözgették, és senki nem tudta, melyik a végleges. 
                    Ahol a főnök hétfőn megkérdezte, mennyi pénz van a kasszában, és péntekre kapta meg a választ.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50">
              <CardContent className="pt-6 flex items-start gap-4">
                <Target className="h-6 w-6 text-secondary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Mert a kis cégeknek is jár a normális szoftver
                  </h4>
                  <p className="text-muted-foreground">
                    Nem kell milliókat költeni. Nem kell IT csapat. 
                    Valami, ami csak működik, és nem bánik úgy veled, 
                    mintha kegyet gyakorolna, hogy használhatod.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50">
              <CardContent className="pt-6 flex items-start gap-4">
                <Code2 className="h-6 w-6 text-accent flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Mert szeretünk építeni
                  </h4>
                  <p className="text-muted-foreground">
                    Ez az, amiben jók vagyunk. Szoftvert írni, problémákat megoldani. 
                    Nem marketingelni, nem pitchelni, nem befektetőket győzködni. 
                    Építeni.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Jövőkép */}
        <div className="max-w-4xl mx-auto mb-16">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            Hova tartunk?
          </h3>
          
          <Card className="border-primary/30 bg-gradient-to-br from-card to-primary/5">
            <CardContent className="pt-8 pb-8 text-center space-y-6">
              <p className="text-xl text-muted-foreground">
                Nem akarunk a következő SAP lenni. 
                Nem akarunk 10.000 funkcióval rendelkező monolit.
              </p>
              <p className="text-xl font-semibold text-foreground">
                Azt akarjuk, hogy 100 kis cég azt mondja: 
                <span className="text-primary"> "Végre valami, ami működik."</span>
              </p>
              <p className="text-muted-foreground">
                Ha ez megvan, akkor jók vagyunk. Ha nem, akkor még dolgozunk rajta.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Őszinte figyelmeztetés */}
        <div className="max-w-3xl mx-auto">
          <Card className="border-accent/30 bg-accent/5">
            <CardContent className="pt-6 flex items-start gap-4">
              <AlertTriangle className="h-6 w-6 text-accent flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-accent mb-2">
                  Egy utolsó őszinte szó
                </h4>
                <p className="text-muted-foreground text-sm">
                  Nem vagyunk tökéletesek. A szoftvernek vannak hibái. Néha lassabban válaszolunk, mint kellene.
                  Néha olyan funkciókat csinálunk, amit senki nem kér, és olyanokat késleltetünk, amit mindenki akar.
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  De minden reggel azzal a szándékkal ülünk le, hogy jobbá tegyük. 
                  Ez többet ér, mint bármilyen ígéret.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <p className="text-muted-foreground mb-4">
            Ha eddig eljutottál az olvasásban, valószínűleg értékeled az őszinteséget.
          </p>
          <p className="text-xl font-semibold text-foreground">
            Próbáld ki. Ha nem jön be, nem haragszunk.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
