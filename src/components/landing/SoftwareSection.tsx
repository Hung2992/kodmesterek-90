import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  FileText, 
  Calculator, 
  Package, 
  Phone, 
  Mail, 
  Truck,
  Shield,
  Wallet,
  Calendar,
  BarChart3,
  Settings,
  Database,
  Cloud,
  Code2,
  Smartphone,
  Globe,
  Atom,
  Lock,
  Key,
  FileCheck,
  TrendingUp
} from 'lucide-react';

/**
 * SoftwareSection - Részletes szoftver bemutató
 * 
 * Mit tud, hogyan működik, mire épül
 */
export const SoftwareSection: React.FC = () => {
  const modules = [
    {
      icon: Users,
      title: "HR & Munkaerő",
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      features: [
        "Munkaidő nyilvántartás (be/kilépés)",
        "Szabadságkezelés és jóváhagyás",
        "Teljesítményértékelések",
        "Bérszámfejtés nyilvántartás",
        "Szabadságkeret követés"
      ],
      badge: "Teljes"
    },
    {
      icon: Package,
      title: "Készlet & Raktár",
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      features: [
        "Raktárak kezelése",
        "Termék nyilvántartás (SKU)",
        "Készletszintek követése",
        "Mozgások naplózása",
        "Min/max riasztások"
      ],
      badge: "Teljes"
    },
    {
      icon: Phone,
      title: "CRM & Sales",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      features: [
        "Kapcsolatok kezelése",
        "Lead tracking",
        "Üzleti pipeline",
        "Tevékenység napló",
        "Konverziók követése"
      ],
      badge: "Teljes"
    },
    {
      icon: Mail,
      title: "Marketing",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      features: [
        "Email kampányok",
        "Feliratkozók kezelése",
        "Kampány statisztikák",
        "Ütemezett küldés",
        "A/B tesztelés (hamarosan)"
      ],
      badge: "Fejlesztés alatt"
    },
    {
      icon: Truck,
      title: "Logisztika",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      features: [
        "Szállítmány tracking",
        "Carrier kezelés",
        "Státusz követés",
        "Várható érkezések",
        "Szállítási előzmények"
      ],
      badge: "Teljes"
    },
    {
      icon: Calculator,
      title: "Pénzügyek",
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      features: [
        "Tranzakció kezelés",
        "Számlák nyilvántartás",
        "Fizetések követése",
        "Jutalékok számítása",
        "Export funkciók"
      ],
      badge: "Teljes"
    },
    {
      icon: FileText,
      title: "Szerződések",
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      features: [
        "Sablon rendszer",
        "Digitális aláírás",
        "Verziókezelés",
        "Lejárati figyelmeztetés",
        "PDF generálás"
      ],
      badge: "Teljes"
    },
    {
      icon: Wallet,
      title: "Web3 & DeFi",
      color: "text-indigo-500",
      bgColor: "bg-indigo-500/10",
      features: [
        "Wallet auth (MetaMask, WalletConnect)",
        "On-chain identity & access control",
        "Immutable audit trail",
        "Multi-chain (ETH, Polygon, Base, Arbitrum)",
        "Enterprise treasury & DeFi yield",
        "Kripto payroll & token vesting",
        "Smart contract integráció",
        "IPFS decentralizált tárolás"
      ],
      badge: "Teljes"
    }
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Főcím */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <Badge className="mb-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0 px-4 py-1">
            ⚛️ Kvantum-rezisztens architektúra
          </Badge>
          <h2 className="text-4xl font-bold mb-6 text-foreground">
            A szoftver részletesen
          </h2>
          <p className="text-xl text-muted-foreground">
            Kvantum számítástechnikai fenyegetésekre felkészített architektúra - minden modul, minden funkció
          </p>
        </div>

        {/* Modulok grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {modules.map((module, index) => (
            <Card key={index} className="group hover:shadow-lg transition-all hover:border-primary/30">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className={`p-3 rounded-lg ${module.bgColor}`}>
                    <module.icon className={`h-6 w-6 ${module.color}`} />
                  </div>
                  <Badge 
                    variant={module.badge === "Teljes" ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {module.badge}
                  </Badge>
                </div>
                <CardTitle className="text-lg mt-3">{module.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {module.features.map((feature, fIndex) => (
                    <li key={fIndex} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className={`mt-1.5 w-1.5 h-1.5 rounded-full ${module.bgColor.replace('/10', '')} flex-shrink-0`} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Kvantum biztonság szekció */}
        <div className="max-w-5xl mx-auto mb-20">
          <Card className="bg-gradient-to-br from-purple-900/30 via-card to-blue-900/30 border-purple-500/30 overflow-hidden">
            <CardContent className="pt-10 pb-10">
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 rounded-full mb-4">
                  <Atom className="h-5 w-5 text-purple-400 animate-spin" style={{ animationDuration: '3s' }} />
                  <span className="text-sm font-mono text-purple-400">QUANTUM SECURITY</span>
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Miért kvantum-biztonság?
                </h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  A kvantum számítógépek fejlődésével a ma használt RSA és ECC titkosítások sebezhetővé válnak. 
                  A Kvantom már most felkészült.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center p-4">
                  <Lock className="h-10 w-10 mx-auto mb-3 text-purple-400" />
                  <h4 className="font-semibold text-foreground mb-2">CRYSTALS-Kyber</h4>
                  <p className="text-sm text-muted-foreground">
                    NIST által standardizált, NSA CNSA 2.0 kompatibilis kulcscsere
                  </p>
                </div>
                <div className="text-center p-4">
                  <Key className="h-10 w-10 mx-auto mb-3 text-blue-400" />
                  <h4 className="font-semibold text-foreground mb-2">CRYSTALS-Dilithium</h4>
                  <p className="text-sm text-muted-foreground">
                    Kvantum-rezisztens digitális aláírás minden tranzakcióhoz
                  </p>
                </div>
                <div className="text-center p-4">
                  <Shield className="h-10 w-10 mx-auto mb-3 text-green-400" />
                  <h4 className="font-semibold text-foreground mb-2">Hybrid titkosítás</h4>
                  <p className="text-sm text-muted-foreground">
                    Klasszikus + post-quantum réteg a maximális védelem érdekében
                  </p>
                </div>
              </div>

              <div className="mt-8 text-center space-y-4">
                <Badge variant="outline" className="border-purple-500/50 text-purple-300">
                  🏆 Az elsők között globálisan az ERP kategóriában
                </Badge>
                <p className="text-sm text-muted-foreground max-w-xl mx-auto italic">
                  A Kvantom nem igényel kvantum számítógépet – a védelem klasszikus infrastruktúrán fut, jövőbiztos kriptográfiával.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Web3 & DeFi szekció */}
        <div className="max-w-5xl mx-auto mb-20">
          <Card className="bg-gradient-to-br from-indigo-900/30 via-card to-purple-900/30 border-indigo-500/30 overflow-hidden">
            <CardContent className="pt-10 pb-10">
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/20 rounded-full mb-4">
                  <Wallet className="h-5 w-5 text-indigo-400" />
                  <span className="text-sm font-mono text-indigo-400">WEB3 NATIVE ERP</span>
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Blockchain-alapú vállalatirányítás
                </h3>
                <p className="text-muted-foreground max-w-2xl mx-auto mb-3">
                  Az első ERP, ami natívan integrálja a Web3 technológiákat - nem utólag csatolva, hanem az architektúra részéként.
                </p>
                <p className="text-sm text-muted-foreground/80 max-w-xl mx-auto italic">
                  A Web3 és kripto funkciók modulárisan, szerepkör-alapon aktiválhatók — klasszikus működés mellett is teljes értékű ERP marad.
                </p>
              </div>

              <div className="grid md:grid-cols-4 gap-6 mb-8">
                <div className="text-center p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-orange-500/20 flex items-center justify-center">
                    <span className="text-2xl">🦊</span>
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">Wallet Login</h4>
                  <p className="text-sm text-muted-foreground">
                    MetaMask, WalletConnect, Coinbase Wallet támogatás
                  </p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <span className="text-2xl">🔐</span>
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">On-chain Access</h4>
                  <p className="text-sm text-muted-foreground">
                    Identity & access control on-chain bizonyítékkal
                  </p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <span className="text-2xl">⛓️</span>
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">Multi-Chain</h4>
                  <p className="text-sm text-muted-foreground">
                    Ethereum, Polygon, Base, Arbitrum támogatás
                  </p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-green-500/20 flex items-center justify-center">
                    <span className="text-2xl">🏦</span>
                  </div>
                  <h4 className="font-semibold text-foreground mb-2">Treasury</h4>
                  <p className="text-sm text-muted-foreground">
                    Multi-sig treasury kezelés, DeFi yield tracking
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-background/50 rounded-lg p-6">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-indigo-400" />
                    On-Chain Audit Trail
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      Kritikus műveletek blockchain-re írása
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      Immutable szerződés aláírások
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      Compliance bizonyítékok real-time
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
                      Timestamp proof minden tranzakcióhoz
                    </li>
                  </ul>
                </div>
                <div className="bg-background/50 rounded-lg p-6">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-green-400" />
                    Kripto Treasury Management
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                      Több wallet egyetlen dashboardon
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                      Real-time portfolio értékelés
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                      DeFi pozíció tracking (staking, LP)
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                      Automatikus könyvelési export
                    </li>
                  </ul>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-background/50 rounded-lg p-6">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5 text-orange-400" />
                    Kripto Payroll & Vesting
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                      Bérfizetés kripto-ban (ETH, USDC, USDT)
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                      Token vesting ütemezések
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                      Cliff & linear unlock támogatás
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                      Batch payment gas optimalizáció
                    </li>
                  </ul>
                </div>
                <div className="bg-background/50 rounded-lg p-6">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Database className="h-5 w-5 text-cyan-400" />
                    Smart Contracts & Tárolás
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
                      Custom smart contract integráció
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
                      IPFS decentralizált fájltárolás
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
                      On-chain document hash verification
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
                      DAO governance integráció
                    </li>
                  </ul>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mt-6">
                <div className="bg-background/50 rounded-lg p-6 border border-red-500/20">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Lock className="h-5 w-5 text-red-400" />
                    Governance & Risk
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                      Role-based on-chain permissioning
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                      Multi-sig policy enforcement
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                      Emergency pause / circuit breaker
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                      Threshold-based approval flow
                    </li>
                  </ul>
                </div>

                <div className="bg-background/50 rounded-lg p-6 border border-purple-500/20">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-purple-400" />
                    Compliance Bridge
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                      On-chain ↔ Off-chain audit export
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                      PDF / JSON / XBRL formátumok
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                      Jurisdiction-aware timestamping
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                      EU / US / APAC compliance mapping
                    </li>
                  </ul>
                </div>

                <div className="bg-background/50 rounded-lg p-6 border border-amber-500/20">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-amber-400" />
                    Treasury Advanced
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                      Policy-based rebalancing
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                      Stable/volatile ratio management
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                      Treasury simulation & scenario
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                      Gas & market shock preview
                    </li>
                  </ul>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mt-6">
                <div className="bg-background/50 rounded-lg p-6 border border-blue-500/20">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Key className="h-5 w-5 text-blue-400" />
                    Access & Identity Bridge
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      On-chain ↔ Corporate IAM szinkron
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      SSO + Web3 wallet linking
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      Verifiable Credentials (DID)
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      Session-aware permission sync
                    </li>
                  </ul>
                </div>

                <div className="bg-background/50 rounded-lg p-6 border border-pink-500/20">
                  <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-pink-400" />
                    Insurance & Liability
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-pink-500 rounded-full" />
                      Smart contract audit integráció
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-pink-500 rounded-full" />
                      On-chain insurance hooks (Nexus, Unslashed)
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-pink-500 rounded-full" />
                      Liability event logging
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-pink-500 rounded-full" />
                      Risk transfer dokumentáció
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 text-center">
                <Badge variant="outline" className="border-indigo-500/50 text-indigo-300">
                  🔗 Hybrid Architecture: Web2 megbízhatóság + Web3 transzparencia
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* DAO → Kft. Compliance Use Case */}
        <div className="max-w-5xl mx-auto mb-16">
          <Card className="bg-gradient-to-br from-emerald-950/50 to-teal-950/30 border-emerald-500/30">
            <CardHeader>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-xl bg-emerald-500/20">
                  <FileText className="h-8 w-8 text-emerald-400" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-foreground">
                    Use Case: DAO → Kft. Compliance Bridge
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Magyar jogi kontextusban működő DAO struktúra
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="bg-background/50 rounded-lg p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">🏛️</span>
                    <h4 className="font-semibold text-foreground">Jogi wrapper</h4>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• DAO mint Kft. "digitális melléklet"</li>
                    <li>• Alapító okirat ↔ Smart contract link</li>
                    <li>• Cégjegyzékbe bejegyezhető struktúra</li>
                    <li>• NAV-kompatibilis tranzakció export</li>
                  </ul>
                </div>

                <div className="bg-background/50 rounded-lg p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">⚖️</span>
                    <h4 className="font-semibold text-foreground">Governance mapping</h4>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Token voting → Taggyűlési szavazat</li>
                    <li>• Multi-sig → Együttes aláírási jog</li>
                    <li>• Proposal → Napirendi pont</li>
                    <li>• On-chain quorum = jogi határozatképesség</li>
                  </ul>
                </div>

                <div className="bg-background/50 rounded-lg p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">📊</span>
                    <h4 className="font-semibold text-foreground">Pénzügyi compliance</h4>
                  </div>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Kripto → HUF árfolyam naplózás</li>
                    <li>• Éves beszámoló generálás</li>
                    <li>• ÁFA és SZJA kalkuláció</li>
                    <li>• MNB jelentési export</li>
                  </ul>
                </div>
              </div>

              <div className="bg-emerald-500/10 rounded-lg p-4 border border-emerald-500/20">
                <p className="text-sm text-emerald-300 text-center">
                  <strong>Eredmény:</strong> Jogi szempontból érvényes magyar Kft., ami on-chain governance-szel működik, 
                  teljes audit trail-lel és NAV-kompatibilis reporting-gel.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Web3 Architektúra Diagram */}
        <div className="max-w-5xl mx-auto mb-16">
          <Card className="bg-gradient-to-br from-slate-950/50 to-zinc-950/30 border-slate-500/30">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-foreground">
                Web3 Enterprise Architektúra
              </CardTitle>
              <p className="text-sm text-muted-foreground text-center">
                7 rétegű enterprise stack: infrastruktúrától az ERP integrációig
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-7 gap-2 mb-6">
                {[
                  { layer: "L1", name: "Infra", color: "bg-indigo-500", items: ["ETH", "Polygon", "IPFS"] },
                  { layer: "L2", name: "Contracts", color: "bg-purple-500", items: ["QCX", "NFT", "DAO"] },
                  { layer: "L3", name: "Finance", color: "bg-emerald-500", items: ["Payroll", "Treasury", "DeFi"] },
                  { layer: "L4", name: "Governance", color: "bg-red-500", items: ["RBAC", "Multi-sig", "Pause"] },
                  { layer: "L5", name: "Identity", color: "bg-blue-500", items: ["SSO", "DID", "Sync"] },
                  { layer: "L6", name: "Compliance", color: "bg-violet-500", items: ["Audit", "Export", "Insurance"] },
                  { layer: "L7", name: "ERP", color: "bg-amber-500", items: ["HR", "CRM", "Finance"] }
                ].map((layer, idx) => (
                  <div key={idx} className="text-center">
                    <div className={`${layer.color} rounded-t-lg py-2 px-1`}>
                      <span className="text-xs font-bold text-white">{layer.layer}</span>
                    </div>
                    <div className="bg-background/50 rounded-b-lg py-3 px-2 border border-t-0 border-slate-700">
                      <p className="text-xs font-semibold text-foreground mb-2">{layer.name}</p>
                      <div className="space-y-1">
                        {layer.items.map((item, i) => (
                          <p key={i} className="text-[10px] text-muted-foreground">{item}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="w-8 h-[2px] bg-gradient-to-r from-indigo-500 to-amber-500" />
                <span>Data Flow: L1 → L7</span>
                <span className="w-8 h-[2px] bg-gradient-to-r from-amber-500 to-indigo-500" />
              </div>

              <div className="mt-4 text-center">
                <Badge variant="outline" className="text-xs border-slate-500/50 text-slate-400">
                  📐 Teljes architektúra diagram: docs/diagrams/web3-architecture.mmd
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Technológia stack */}
        <div className="max-w-4xl mx-auto mb-16">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            Mire épül?
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="text-center">
              <CardContent className="pt-6">
                <Code2 className="h-10 w-10 mx-auto mb-4 text-primary" />
                <h4 className="font-semibold mb-2">Frontend</h4>
                <p className="text-sm text-muted-foreground">
                  React, TypeScript, Tailwind CSS. Modern, gyors, megbízható.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <Database className="h-10 w-10 mx-auto mb-4 text-secondary" />
                <h4 className="font-semibold mb-2">Backend</h4>
                <p className="text-sm text-muted-foreground">
                  Supabase (PostgreSQL). Biztonságos, skálázható adatbázis.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="pt-6">
                <Cloud className="h-10 w-10 mx-auto mb-4 text-accent" />
                <h4 className="font-semibold mb-2">Infrastruktúra</h4>
                <p className="text-sm text-muted-foreground">
                  Felhőben fut, automatikus mentések, 99.9% üzemidő.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Platform támogatás */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-10 text-foreground">
            Hol használható?
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <Globe className="h-8 w-8 text-primary" />
                <div>
                  <h4 className="font-semibold">Böngésző</h4>
                  <p className="text-sm text-muted-foreground">
                    Chrome, Firefox, Safari, Edge - bármelyik modern böngészőben
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 flex items-center gap-4">
                <Smartphone className="h-8 w-8 text-muted-foreground" />
                <div>
                  <h4 className="font-semibold text-muted-foreground">Mobil app</h4>
                  <p className="text-sm text-muted-foreground">
                    Még nincs natív app - a böngészős verzió reszponzív
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Biztonsági badge-ek */}
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Badge variant="outline" className="py-2 px-4 text-sm">
              <Shield className="h-4 w-4 mr-2" />
              SSL titkosítás
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm">
              <Settings className="h-4 w-4 mr-2" />
              GDPR megfelelő
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              Napi mentés
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm">
              <Calendar className="h-4 w-4 mr-2" />
              Rendszeres frissítések
            </Badge>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SoftwareSection;
