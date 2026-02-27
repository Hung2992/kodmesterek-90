import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Atom,
  ArrowRight,
  CheckCircle,
  Globe,
  Code2
} from 'lucide-react';

/**
 * HeroSection - Kvantom technológia alapú szoftverfejlesztés
 * 
 * Tiszta marketing: weboldalak, webshopok, appok, számlázás, minden szoftver
 */
export const HeroSection: React.FC = () => {
  return (
    <section className="relative py-24 overflow-hidden">
      {/* Háttér gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-950/20 via-background to-blue-950/20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Credibility Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 mb-4">
            <Atom className="h-4 w-4 text-purple-400" />
            <span className="text-sm font-mono text-purple-300">
              Kvantom OTP Bank · Stratégiai banki partner
            </span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 mb-8">
            <Shield className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-xs font-mono text-emerald-300">
              Powered by OTP Bank · 49% Revenue Partnership · 20% Equity
            </span>
          </div>

          {/* Fő headline */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="text-foreground">Minden szoftver.</span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Kvantum-biztosan.
            </span>
          </h1>

          {/* Sub-headline */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Weboldalak, webshopok, web appok, mobilalkalmazások, számlázó rendszerek, 
            vállalatirányítás — <strong className="text-foreground">bármilyen szoftver</strong>, 
            kvantum-rezisztens biztonsággal.
          </p>

          {/* Value props */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <Globe className="h-4 w-4 mr-2 text-blue-500" />
              Weboldalak & Webshopok
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <Code2 className="h-4 w-4 mr-2 text-green-500" />
              Web & Mobil Appok
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" />
              Számlázás & ERP
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <Shield className="h-4 w-4 mr-2 text-purple-500" />
              Kvantum-biztonság
            </Badge>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-8" asChild>
              <Link to="/auth">
                Kipróbálom
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-purple-500/30 hover:bg-purple-500/10" asChild>
              <a href="#szolgaltatasok">
                <Atom className="mr-2 h-5 w-5 text-purple-400" />
                Mit csinálunk?
              </a>
            </Button>
          </div>

          {/* Trust indicator */}
          <p className="mt-12 text-sm text-muted-foreground">
            🏦 Kvantom OTP Bank — Banki szintű szoftverfejlesztés, weboldalaktól a komplex vállalatirányításig
          </p>
          <p className="mt-2 text-xs text-muted-foreground/70 font-mono">
            OTP Bank Strategic Partner · Post-quantum security · Enterprise-grade · Zero-error SLA
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
