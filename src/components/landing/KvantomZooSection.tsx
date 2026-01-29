import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Coins, 
  Trophy, 
  Vote, 
  Gift, 
  Shield,
  TrendingUp,
  Wallet,
  Star,
  Target,
  Zap,
  Award,
  ArrowRight
} from 'lucide-react';

const KvantomZooSection = () => {
  const affiliateFeatures = [
    {
      icon: Users,
      title: "Referral Program",
      description: "Hívd meg partnereidet és keress jutalékot minden sikeres ajánlás után",
      features: ["Signup bonus", "Recurring jutalék", "Multi-tier struktúra"]
    },
    {
      icon: TrendingUp,
      title: "Earnings Dashboard",
      description: "Valós idejű áttekintés a bevételeidről és a pipeline-ról",
      features: ["Havi bontás", "Pending/Approved tracking", "Payout history"]
    },
    {
      icon: Trophy,
      title: "Leaderboard & Badges",
      description: "Versenyezz a top affiliate-ekkel és szerezz exkluzív badge-eket",
      features: ["Global ranking", "Badge multipliers", "Achievement system"]
    }
  ];

  const daoFeatures = [
    {
      icon: Vote,
      title: "Governance Voting",
      description: "Szavazz a platform jövőjéről és a fontos döntésekről",
      features: ["Proposal rendszer", "Quorum szabályok", "Execution tracking"]
    },
    {
      icon: Coins,
      title: "Treasury Management",
      description: "Transzparens közösségi pénztár kezelés on-chain",
      features: ["Multi-sig védelem", "Spending proposals", "Audit trail"]
    },
    {
      icon: Shield,
      title: "Anti-Fraud Protection",
      description: "AI-alapú fraud detection és közösségi moderálás",
      features: ["IP monitoring", "Device fingerprint", "DAO ban voting"]
    }
  ];

  const tokenFeatures = [
    {
      icon: Wallet,
      title: "QCX Token",
      description: "A Kvantom ökoszisztéma natív utility tokenje",
      benefits: ["Governance jogok", "Premium funkciók", "Staking rewards"]
    },
    {
      icon: Gift,
      title: "Reward Mechanics",
      description: "Többféle módon szerezhetsz tokeneket",
      benefits: ["Referral earnings", "Activity rewards", "Loyalty bonus"]
    },
    {
      icon: Star,
      title: "NFT Membership",
      description: "Tier-alapú NFT-k exkluzív előnyökkel",
      benefits: ["Bronze → Silver → Gold", "Voting power boost", "Fee discounts"]
    }
  ];

  const strategicFeatures = [
    {
      icon: Shield,
      title: "Reputation Score",
      description: "Egységes reputációs rendszer affiliate + DAO + token alapon",
      gradient: "from-green-500/20 to-emerald-500/10",
      borderColor: "border-green-500/20"
    },
    {
      icon: Wallet,
      title: "Payout Bridge",
      description: "QCX → Fiat/Crypto konverzió NAV-kompatibilis számlázással",
      gradient: "from-cyan-500/20 to-blue-500/10",
      borderColor: "border-cyan-500/20"
    },
    {
      icon: Target,
      title: "Governance Roadmap",
      description: "DAO proposal → Fejlesztési backlog automatikus binding",
      gradient: "from-violet-500/20 to-purple-500/10",
      borderColor: "border-violet-500/20"
    }
  ];

  const tiers = [
    { name: "Bronze", color: "bg-amber-600", benefits: ["Basic voting", "5% fee discount", "1x multiplier"] },
    { name: "Silver", color: "bg-slate-400", benefits: ["Priority support", "15% fee discount", "2x multiplier"] },
    { name: "Gold", color: "bg-yellow-500", benefits: ["Exclusive access", "30% fee discount", "5x multiplier"] },
    { name: "Platinum", color: "bg-purple-500", benefits: ["Advisory board", "50% fee discount", "10x multiplier"] }
  ];

  return (
    <section id="kvantom-zoo" className="py-20 bg-gradient-to-b from-background via-orange-950/10 to-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-orange-500/50 text-orange-300">
            🦁 Kvantom-Zoo Ecosystem
          </Badge>
          <h2 className="text-4xl font-bold mb-4 text-foreground">
            Affiliate & DAO Platform
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Decentralizált közösségi növekedés. Keress jutalékot, szavazz a jövőről, 
            és legyél részese a Kvantom ökoszisztémának.
          </p>
        </div>

        {/* Affiliate Program Section */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 text-foreground flex items-center justify-center gap-2">
            <Users className="h-6 w-6 text-orange-400" />
            Affiliate Program
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {affiliateFeatures.map((feature, idx) => (
              <Card key={idx} className="bg-gradient-to-br from-orange-950/30 to-background border-orange-500/20 hover:border-orange-500/40 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-orange-500/20">
                      <feature.icon className="h-6 w-6 text-orange-400" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{feature.description}</p>
                  <ul className="space-y-2">
                    {feature.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* DAO Governance Section */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 text-foreground flex items-center justify-center gap-2">
            <Vote className="h-6 w-6 text-blue-400" />
            DAO Governance
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {daoFeatures.map((feature, idx) => (
              <Card key={idx} className="bg-gradient-to-br from-blue-950/30 to-background border-blue-500/20 hover:border-blue-500/40 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/20">
                      <feature.icon className="h-6 w-6 text-blue-400" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{feature.description}</p>
                  <ul className="space-y-2">
                    {feature.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Token & Rewards Section */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 text-foreground flex items-center justify-center gap-2">
            <Coins className="h-6 w-6 text-yellow-400" />
            Token & Rewards
          </h3>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {tokenFeatures.map((feature, idx) => (
              <Card key={idx} className="bg-gradient-to-br from-yellow-950/30 to-background border-yellow-500/20 hover:border-yellow-500/40 transition-colors">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-yellow-500/20">
                      <feature.icon className="h-6 w-6 text-yellow-400" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{feature.description}</p>
                  <ul className="space-y-2">
                    {feature.benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Membership Tiers */}
          <Card className="bg-gradient-to-br from-purple-950/30 to-background border-purple-500/20">
            <CardHeader>
              <CardTitle className="text-xl text-center flex items-center justify-center gap-2">
                <Award className="h-5 w-5 text-purple-400" />
                NFT Membership Tiers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {tiers.map((tier, idx) => (
                  <div key={idx} className="text-center p-4 rounded-lg bg-background/50 border border-purple-500/10">
                    <div className={`w-12 h-12 ${tier.color} rounded-full mx-auto mb-3 flex items-center justify-center`}>
                      <Star className="h-6 w-6 text-white" />
                    </div>
                    <h4 className="font-semibold mb-2">{tier.name}</h4>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      {tier.benefits.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Strategic Features - NEW */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 text-foreground flex items-center justify-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            Stratégiai Infrastruktúra
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            {strategicFeatures.map((feature, idx) => (
              <Card key={idx} className={`bg-gradient-to-br ${feature.gradient} ${feature.borderColor} hover:shadow-lg transition-all`}>
                <CardContent className="py-8 text-center">
                  <div className="p-4 rounded-full bg-background/50 inline-block mb-4">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h4 className="text-lg font-bold mb-2">{feature.title}</h4>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-center mb-8 text-foreground">
            Hogyan működik?
          </h3>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { step: "1", title: "Regisztrálj", desc: "Hozd létre affiliate fiókodat", icon: Target },
              { step: "2", title: "Szerezz kódot", desc: "Kapj egyedi referral linket", icon: Zap },
              { step: "3", title: "Hívj meg", desc: "Oszd meg partnerekkel", icon: Users },
              { step: "4", title: "Keress", desc: "Kapj jutalékot minden után", icon: Coins }
            ].map((item, idx) => (
              <div key={idx} className="text-center p-6 rounded-lg bg-background/50 border border-border relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-xs font-bold text-primary-foreground">
                  {item.step}
                </div>
                <item.icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h4 className="font-semibold mb-1">{item.title}</h4>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
                {idx < 3 && (
                  <ArrowRight className="absolute -right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground hidden md:block" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Card className="inline-block bg-gradient-to-r from-orange-500/20 via-purple-500/20 to-blue-500/20 border-primary/30">
            <CardContent className="py-8 px-12">
              <h3 className="text-2xl font-bold mb-2">Csatlakozz a Kvantom-Zoo közösséghez!</h3>
              <p className="text-muted-foreground mb-6">
                Legyél részese a növekedésnek és profitálj a közösség sikeréből
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600">
                  <Users className="h-4 w-4 mr-2" />
                  Affiliate regisztráció
                </Button>
                <Button size="lg" variant="outline">
                  <Vote className="h-4 w-4 mr-2" />
                  DAO Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default KvantomZooSection;