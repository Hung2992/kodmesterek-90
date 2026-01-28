import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Atom,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

/**
 * HeroSection - Enterprise-ready hero befektetőknek és döntéshozóknak
 * 
 * Punchline + credibility badge + CTA
 */
export const HeroSection: React.FC = () => {
  return (
    <section className="relative py-24 overflow-hidden">
      {/* Háttér gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-950/20 via-background to-blue-950/20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Credibility Badge - Enterprise statement */}
          {/* English credibility badge for international positioning */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/30 mb-8">
            <Shield className="h-4 w-4 text-purple-400" />
            <span className="text-sm font-mono text-purple-300">
              Enterprise ERP, secured for a post-quantum world
            </span>
          </div>

          {/* Fő headline - befektetői punchline */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="text-foreground">Az üzleti adataid</span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              kvantum-biztosak
            </span>
          </h1>

          {/* Sub-headline */}
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            A világ első <strong className="text-foreground">kvantum-rezisztens ERP rendszere</strong>.
            <br className="hidden md:block" />
            Compliance-ready, jövőbiztos vállalatirányítás.
          </p>

          {/* Value props */}
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              NIST standardizált
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              NSA CNSA 2.0
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              Hybrid titkosítás
            </Badge>
            <Badge variant="outline" className="py-2 px-4 text-sm border-muted-foreground/30">
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
              GDPR megfelelő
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
              <a href="#why-now">
                <Atom className="mr-2 h-5 w-5 text-purple-400" />
                Miért most?
              </a>
            </Button>
          </div>

          {/* Trust indicator with audit-ready language */}
          <p className="mt-12 text-sm text-muted-foreground">
            🏆 Az elsők között globálisan az ERP kategóriában, akik post-quantum védelmet implementáltak
          </p>
          <p className="mt-2 text-xs text-muted-foreground/70 font-mono">
            Designed with long-term cryptographic resilience in mind
          </p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
