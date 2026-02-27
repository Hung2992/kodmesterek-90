import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, MessageCircle, Clock, Shield } from 'lucide-react';

/**
 * ClosingCTASection - Erős záró konverziós blokk
 */
export const ClosingCTASection: React.FC = () => {
  return (
    <section className="py-24 bg-gradient-to-br from-purple-950/30 via-background to-blue-950/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-purple-900/10 via-transparent to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
            Van egy ötleted?
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Mi megépítjük.
            </span>
          </h2>
          
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Mondd el mit akarsz — weboldal, webshop, app, számlázó, bármi. 
            24 órán belül válaszolunk, ajánlattal. 
            <strong className="text-emerald-400">Ha hiba van, mi fizetünk.</strong>
          </p>

          {/* Trust indicators */}
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4 text-primary" />
              <span>Válasz 24 órán belül</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4 text-primary" />
              <span>Kvantum-biztos fejlesztés</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MessageCircle className="h-4 w-4 text-primary" />
              <span>Ingyenes konzultáció</span>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-10 py-6 text-lg" asChild>
              <Link to="/auth">
                Kérj ajánlatot
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-primary/30 hover:bg-primary/10 px-10 py-6 text-lg" asChild>
              <a href="mailto:info@kvantom.hu">
                <MessageCircle className="mr-2 h-5 w-5" />
                Beszéljünk
              </a>
            </Button>
          </div>

          {/* Social proof */}
          <Card className="max-w-2xl mx-auto border-muted bg-card/50">
            <CardContent className="pt-6 pb-6">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">50+</div>
                  <p className="text-xs text-muted-foreground">Leszállított projekt</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">99.9%</div>
                  <p className="text-xs text-muted-foreground">Uptime garancia</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">2-4 hét</div>
                  <p className="text-xs text-muted-foreground">MVP szállítás</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <p className="mt-8 text-sm text-muted-foreground/70">
            Nincs kötelezettség. Nincs rejtett költség. Csak egy beszélgetés.
          </p>
          <p className="mt-2 text-xs text-emerald-400/70 font-mono">
            🏦 Kvantom · Bank-Grade Platform · Strategic Banking Partner · Zero-error SLA
          </p>
        </div>
      </div>
    </section>
  );
};

export default ClosingCTASection;
