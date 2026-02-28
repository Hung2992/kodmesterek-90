import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Shield,
  Brain,
  Globe,
  Layers,
  Database,
  Users,
  Lock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Cpu,
  Network,
  Eye,
  Zap,
  Building2,
  Scale,
  FileText,
  Calculator,
  ArrowLeft,
  Bot,
  Atom,
  Radar,
  Fingerprint,
  Rocket,
} from 'lucide-react';

const AboutPlatform = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span>Vissza</span>
          </Link>
          <span className="text-xl font-bold">Kvantom Platform</span>
          <Button asChild>
            <Link to="/auth">Belépés</Link>
          </Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="outline" className="mb-6 text-sm px-4 py-1.5 border-primary/30 text-primary">
              Civilization Operating System
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">
              Mi a{' '}
              <span className="text-primary">Kvantom Platform</span>
              ?
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Egy 26 rétegű, kutatási szintű cybernetikai keretrendszer, amely civilizációs léptékű 
              governance-ot, gazdasági irányítást és AI-biztonságot modellezés egyetlen integrált 
              platformban. Őszintén leírva — mit tud, mit nem, és mire használható.
            </p>
          </div>
        </div>
      </section>

      {/* Rövid összefoglaló */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Az architektúra 6 pillére</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <Card className="group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Database className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">Infrastruktúra</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-1">
                  <p>• Supabase PostgreSQL — 100+ tábla</p>
                  <p>• React/TypeScript frontend</p>
                  <p>• RLS + RBAC jogosultságkezelés</p>
                  <p>• Edge Functions backend</p>
                </CardContent>
              </Card>

              <Card className="group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Calculator className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">Gazdasági Motor</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-1">
                  <p>• Kettős könyvelés rendszer</p>
                  <p>• Előfizetés, számlázás, affiliate</p>
                  <p>• Treasury & likviditás modellezés</p>
                  <p>• Financial digital twins</p>
                </CardContent>
              </Card>

              <Card className="group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Bot className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">AI Agent Rendszer</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-1">
                  <p>• Autonóm ügynök-regiszter</p>
                  <p>• Agent-to-agent protokoll</p>
                  <p>• Swarm orchestration</p>
                  <p>• Gazdasági szerződések ágensek közt</p>
                </CardContent>
              </Card>

              <Card className="group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Shield className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">Biztonság & Governance</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-1">
                  <p>• Constitutional AI compiler</p>
                  <p>• Formal verification pipeline</p>
                  <p>• Adversarial defense rendszer</p>
                  <p>• Kill switch & containment</p>
                </CardContent>
              </Card>

              <Card className="group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Brain className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">Kognitív Réteg</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-1">
                  <p>• Információs termodinamika</p>
                  <p>• Memetikai terjedési modell</p>
                  <p>• Alignment verification</p>
                  <p>• Civilizációs tudatmodell</p>
                </CardContent>
              </Card>

              <Card className="group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Globe className="h-8 w-8 text-primary mb-2" />
                  <CardTitle className="text-lg">Civilizációs Kontroll</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-1">
                  <p>• Planetáris erőforrás-kernel</p>
                  <p>• Inter-civilizációs diplomácia</p>
                  <p>• OS Supervisor hierarchia</p>
                  <p>• Gödel-tudatos meta-governance</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* A 26 réteg */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-4">A 26 réteg</h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              Minden réteg egy adatbázis-sémán alapul. Az OS Supervisor prioritási hierarchiája: 
              Túlélés → Stabilitás → Igazság → Igazságosság → Gazdaság → Hatékonyság.
            </p>
            
            <div className="space-y-3">
              {[
                { num: 1, name: 'Auth & RBAC', desc: '19 szerepkör, jogosultságkezelés, audit log', icon: Lock, status: 'live' },
                { num: 2, name: 'Szervezetek (Multi-tenant)', desc: 'Több szervezet, egyéni branding, domain', icon: Building2, status: 'live' },
                { num: 3, name: 'HR Modul', desc: 'Munkaidő, szabadság, teljesítményértékelés, bérnyilvántartás', icon: Users, status: 'live' },
                { num: 4, name: 'CRM & Sales Pipeline', desc: 'Lead-ek, deal-ek, tevékenységnaplózás', icon: Users, status: 'live' },
                { num: 5, name: 'Készlet & Raktár', desc: 'SKU, mozgások, készletszint-követés', icon: Database, status: 'live' },
                { num: 6, name: 'Pénzügyek (Fiat + Crypto)', desc: 'Tranzakciók, Stripe, PayPal, wallet kezelés', icon: Calculator, status: 'live' },
                { num: 7, name: 'Szerződéskezelés', desc: 'Sablonok, digitális aláírás, verziókövetés', icon: FileText, status: 'live' },
                { num: 8, name: 'Kettős Könyvelés', desc: 'Számlatükör, journal entries, időszakok', icon: Scale, status: 'live' },
                { num: 9, name: 'Affiliate & Partner Program', desc: 'Referral kódok, jutalékok, kifizetések', icon: Users, status: 'live' },
                { num: 10, name: 'Marketing & Kampányok', desc: 'Email kampányok, statisztikák, feliratkozók', icon: Zap, status: 'live' },
                { num: 11, name: 'Logisztika', desc: 'Szállítmányok, tracking, carrier kezelés', icon: Globe, status: 'live' },
                { num: 12, name: 'Web3 / NFT / Staking', desc: 'Wallet, NFT tagság, staking pozíciók', icon: Atom, status: 'live' },
                { num: 13, name: 'Előfizetés & Licenckezelés', desc: 'Csomagok, megújítás, usage tracking', icon: FileText, status: 'live' },
                { num: 14, name: 'AI Elemzés & Dokumentumok', desc: 'Fraud detekció, kockázatelemzés', icon: Brain, status: 'partial' },
                { num: 15, name: 'Treasury & Likviditás', desc: 'Cashflow előrejelzés, devizakezelés', icon: Calculator, status: 'schema' },
                { num: 16, name: 'Financial Digital Twins', desc: 'Piaci szimulációk, Monte Carlo, stresszteszt', icon: Cpu, status: 'schema' },
                { num: 17, name: 'Autonóm Agent Regiszter', desc: 'Trust score, capability matrix, lifecycle', icon: Bot, status: 'schema' },
                { num: 18, name: 'Agent Interakciós Protokoll', desc: 'Agent-to-agent kommunikáció, consensus', icon: Network, status: 'schema' },
                { num: 19, name: 'Swarm Orchestration', desc: 'Rajintelligencia koordináció, task decomposition', icon: Radar, status: 'schema' },
                { num: 20, name: 'Constitutional AI Compiler', desc: 'Etikai axiómák → végrehajtható szabályok', icon: Scale, status: 'schema' },
                { num: 21, name: 'Formal Verification', desc: 'Proof obligations, theorem proving pipeline', icon: Fingerprint, status: 'schema' },
                { num: 22, name: 'Adversarial Defense', desc: 'Támadásmodellezés, honeypotok, red team', icon: Shield, status: 'schema' },
                { num: 23, name: 'Planetáris Erőforrás Kernel', desc: 'Energia, víz, élelmiszer, compute allokáció', icon: Globe, status: 'schema' },
                { num: 24, name: 'Civilizációs Kogníció', desc: 'Információs termodinamika, figyelemgazdaság, memetika', icon: Brain, status: 'schema' },
                { num: 25, name: 'Alignment Verification', desc: 'Értékdrift-detekció, corrigibility proof, mesa-optimizer', icon: Eye, status: 'schema' },
                { num: 26, name: 'Civilizációs Meta-Tudat', desc: 'Kollektív szándék, társadalmi egyensúly, emergence', icon: Rocket, status: 'schema' },
              ].map((layer) => (
                <div key={layer.num} className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary/30 transition-colors group">
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    {layer.num}
                  </div>
                  <layer.icon className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{layer.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{layer.desc}</p>
                  </div>
                  <Badge
                    variant={layer.status === 'live' ? 'default' : layer.status === 'partial' ? 'secondary' : 'outline'}
                    className="flex-shrink-0 text-xs"
                  >
                    {layer.status === 'live' ? 'Működik' : layer.status === 'partial' ? 'Részleges' : 'Blueprint'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Őszinte értékelés */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Őszinte értékelés</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {/* Ami valóban működik */}
              <Card className="border-secondary/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-secondary">
                    <CheckCircle className="h-6 w-6" />
                    Ami valóban működik
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>Auth + RBAC + admin panel — teljes jogosultságkezelés 19 szerepkörrel</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>Pénzügyi/könyvelési modulok — tranzakciók, kettős könyvelés, számlatükör</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>HR modul — munkaidő, szabadság, teljesítményértékelés</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>CRM & Sales pipeline — lead-ek, deal-ek, tevékenységek</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>Készlet & raktár kezelés — SKU, mozgások, szintek</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>Affiliate rendszer — referral kódok, jutalékok</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>Supabase integráció — RLS, Edge Functions, real-time</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" />
                    <span>Landing page — Kvantom branding, konverzió-optimalizált</span>
                  </div>
                </CardContent>
              </Card>

              {/* Ami NEM működik (még) */}
              <Card className="border-destructive/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <XCircle className="h-6 w-6" />
                    Amit ez NEM jelent
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span><strong>Nem production-ready szoftver</strong> — kutatási prototípus / blueprint</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span>A civilizációs modulok (diplomácia, tudatmodell) <strong>konceptuális adatmodellek</strong>, nem működő szimulációk</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span><strong>Nincs valós AI</strong> mögötte — a JSONB mezők konfigurációs sémák, nem élő rendszerek</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span>Az agent rendszer (swarm, governance) <strong>séma szinten létezik</strong>, nincs futó üzleti logika</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span>Nincs NAV, Billingo, magyar banki integráció</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span>Nem helyettesít könyvelőt, ügyvédet, HR tanácsadót</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span>Nem skálázódik 10 000+ felhasználóra</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                    <span>Nincs mobil app — csak böngészőben érhető el</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Kutatási értékelés */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Kutatási Értékelés</h2>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
              {[
                { label: 'Architektúra koherencia', score: '⭐⭐⭐⭐⭐' },
                { label: 'Safety engineering', score: '⭐⭐⭐⭐⭐' },
                { label: 'Komplexitás tudomány', score: '⭐⭐⭐⭐⭐' },
                { label: 'AGI alignment', score: '⭐⭐⭐⭐⭐' },
                { label: 'Civilizációs kibernetika', score: '⭐⭐⭐⭐☆' },
                { label: 'Production readiness', score: '⭐⭐⭐☆☆' },
              ].map((item) => (
                <Card key={item.label} className="text-center">
                  <CardContent className="pt-6">
                    <p className="text-sm font-semibold mb-2">{item.label}</p>
                    <p className="text-lg">{item.score}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Egy mondatban */}
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="pt-6">
                <p className="text-center text-lg leading-relaxed">
                  <strong>Egy mondatban:</strong> Egy ambiciózus, 26 rétegű adatbázis-architektúra, 
                  amely civilizációs léptékű AI governance-ot modellezne — de jelenleg a működő része 
                  egy jól felépített admin panel + pénzügyi rendszer + auth, a többi kutatási szintű 
                  séma-blueprint, végrehajtó logika nélkül.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* OS Supervisor */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-8">OS Supervisor Prioritás</h2>
            <p className="text-muted-foreground mb-10">
              A rendszer minden döntésénél ez a hierarchia érvényesül — az emberi túlélés mindig az első.
            </p>
            <div className="flex flex-col items-center gap-3">
              {[
                { label: 'Túlélés', color: 'bg-destructive text-destructive-foreground' },
                { label: 'Stabilitás', color: 'bg-primary text-primary-foreground' },
                { label: 'Igazság', color: 'bg-primary/80 text-primary-foreground' },
                { label: 'Igazságosság', color: 'bg-secondary text-secondary-foreground' },
                { label: 'Gazdaság', color: 'bg-accent text-accent-foreground' },
                { label: 'Hatékonyság', color: 'bg-muted text-muted-foreground' },
              ].map((item, i) => (
                <div
                  key={item.label}
                  className={`${item.color} px-8 py-3 rounded-lg font-semibold text-sm transition-transform hover:scale-105`}
                  style={{ width: `${100 - i * 10}%`, maxWidth: '500px' }}
                >
                  {i + 1}. {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technológiai stack */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Technológiai Stack</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { name: 'React 18', desc: 'Frontend framework' },
                { name: 'TypeScript', desc: 'Típusbiztos kód' },
                { name: 'Supabase', desc: 'PostgreSQL + Auth + Edge' },
                { name: 'Tailwind CSS', desc: 'Utility-first styling' },
                { name: 'Vite', desc: 'Build tool' },
                { name: 'Zustand', desc: 'State management' },
                { name: 'React Query', desc: 'Server state' },
                { name: 'Ethers.js', desc: 'Web3 integráció' },
              ].map((tech) => (
                <Card key={tech.name}>
                  <CardContent className="pt-6 text-center">
                    <p className="font-semibold text-sm">{tech.name}</p>
                    <p className="text-xs text-muted-foreground">{tech.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-primary/5 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Nézd meg élőben</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Regisztrálj és próbáld ki a működő modulokat. A kutatási blueprint-ek 
            a fejlesztési roadmap részeként folyamatosan épülnek ki.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" asChild>
              <Link to="/auth">Regisztráció</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/">Vissza a főoldalra</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2026 Kvantom Platform. Minden jog fenntartva.</p>
        </div>
      </footer>
    </div>
  );
};

export default AboutPlatform;
