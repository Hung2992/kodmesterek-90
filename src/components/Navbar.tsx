
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import UserMenu from '@/components/UserMenu';
import { cn } from '@/lib/utils';

export function Navbar({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  const { user } = useAuth();

  return (
    <nav
      className={cn(
        'border-b bg-card/50 backdrop-blur-sm px-6 py-3 flex items-center justify-between',
        className
      )}
      {...props}
    >
      <div className="flex items-center">
        <Link to="/" className="font-bold text-lg bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Quantum Platform
        </Link>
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
