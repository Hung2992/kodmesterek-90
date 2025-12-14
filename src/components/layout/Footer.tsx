import React from 'react';
import { Link } from 'react-router-dom';
import { Coins, Shield, FileText, Lock } from 'lucide-react';
import { QCX_TOKEN, ACTIVE_CHAIN } from '@/lib/web3/config';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Coins className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">Quantum2025Mind</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Decentralizált platform a jövő technológiáihoz.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-semibold">Gyors linkek</h4>
            <nav className="flex flex-col gap-2 text-sm">
              <Link to="/pricing" className="text-muted-foreground hover:text-foreground transition-colors">
                Árazás
              </Link>
              <Link to="/web3-pricing" className="text-muted-foreground hover:text-foreground transition-colors">
                Web3 Előfizetés
              </Link>
              <Link to="/quantum-mvp" className="text-muted-foreground hover:text-foreground transition-colors">
                MVP
              </Link>
            </nav>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h4 className="font-semibold">Jogi információk</h4>
            <nav className="flex flex-col gap-2 text-sm">
              <Link to="/terms" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                <FileText className="h-3 w-3" />
                Felhasználási feltételek
              </Link>
              <Link to="/privacy" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                <Lock className="h-3 w-3" />
                Adatvédelmi irányelvek
              </Link>
            </nav>
          </div>

          {/* Token Info */}
          <div className="space-y-4">
            <h4 className="font-semibold flex items-center gap-2">
              <Shield className="h-4 w-4" />
              {QCX_TOKEN.symbol} Token
            </h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Hálózat: {ACTIVE_CHAIN.name}</p>
              <p>Típus: ERC-20</p>
              <a 
                href={`${ACTIVE_CHAIN.explorerUrl}/address/${QCX_TOKEN.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline text-xs"
              >
                Contract megtekintése →
              </a>
            </div>
          </div>
        </div>

        {/* Utility Token Disclaimer */}
        <div className="mt-8 pt-8 border-t">
          <div className="bg-muted/50 rounded-lg p-4 mb-6">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              <strong className="text-foreground">⚠️ Fontos figyelmeztetés:</strong>{' '}
              A {QCX_TOKEN.symbol} kizárólag a platform funkcióinak elérésére szolgáló utility token, 
              nem befektetési eszköz. A token megvásárlása nem jelent tulajdonrészt, osztalékjogot 
              vagy bármilyen pénzügyi hozamra vonatkozó ígéretet. A blockchain tranzakciók 
              visszavonhatatlanok.
            </p>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>© {currentYear} Quantum2025Mind. Minden jog fenntartva.</p>
            <div className="flex items-center gap-4">
              <a 
                href={ACTIVE_CHAIN.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                {ACTIVE_CHAIN.name} Explorer
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
