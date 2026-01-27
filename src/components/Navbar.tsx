
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import UserMenu from '@/components/UserMenu';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Crown, Shield, Star, Wallet, LayoutGrid } from 'lucide-react';

export function Navbar({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  const { user, subscribed, subscription_tier } = useAuth();

  return (
    <nav
      className={cn(
        'border-b bg-card/50 backdrop-blur-sm px-6 py-3 flex items-center justify-between',
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        <Link to="/" className="font-bold text-lg bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Quantum Platform
        </Link>
        {user && subscribed && subscription_tier && (
          <Badge 
            variant="outline" 
            className={`text-xs ${
              subscription_tier === 'Enterprise' 
                ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' 
                : subscription_tier === 'Premium'
                ? 'bg-purple-500/20 text-purple-500 border-purple-500/30'
                : 'bg-blue-500/20 text-blue-500 border-blue-500/30'
            }`}
          >
            {subscription_tier === 'Enterprise' && <Star className="h-3 w-3 mr-1" />}
            {subscription_tier === 'Premium' && <Crown className="h-3 w-3 mr-1" />}
            {subscription_tier === 'Basic' && <Shield className="h-3 w-3 mr-1" />}
            {subscription_tier}
          </Badge>
        )}
      </div>
      
      <div className="flex items-center space-x-4">
        {user ? (
          <>
            <Link to="/licensing-model" className="text-sm font-medium hover:text-primary transition-colors">
              Licensing
            </Link>
            <Link to="/quantum-hustle" className="text-sm font-medium hover:text-primary transition-colors">
              Quantum
            </Link>
            <Link to="/shadow-layer-whitepaper" className="text-sm font-medium hover:text-primary transition-colors">
              Whitepaper
            </Link>
            <Link to="/style-guide" className="text-sm font-medium hover:text-primary transition-colors">
              Style Guide
            </Link>
            <Link to="/web3-pricing" className="text-sm font-medium hover:text-primary transition-colors flex items-center gap-1">
              <Wallet className="h-4 w-4" />
              Web3
            </Link>
            <Link to="/workspace" className="text-sm font-medium text-emerald-600 hover:text-emerald-500 transition-colors flex items-center gap-1">
              <LayoutGrid className="h-4 w-4" />
              Workspace
            </Link>
            <Link to="/admin" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
              Admin
            </Link>
            <UserMenu />
          </>
        ) : (
          <Link 
            to="/auth" 
            className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
          >
            Bejelentkezés
          </Link>
        )}
      </div>
    </nav>
  );
}
