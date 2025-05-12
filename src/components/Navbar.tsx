
import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Navbar({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <nav
      className={cn(
        'border-b bg-white px-6 py-3 flex items-center justify-between',
        className
      )}
      {...props}
    >
      <div className="flex items-center">
        <Link to="/" className="font-bold text-lg">QM.AI</Link>
      </div>
      <div className="flex items-center space-x-4">
        <Link to="/licensing-model" className="text-sm font-medium">Licensing</Link>
        <Link to="/quantum-hustle" className="text-sm font-medium">Quantum</Link>
        <Link to="/shadow-layer-whitepaper" className="text-sm font-medium">Whitepaper</Link>
        <Link to="/style-guide" className="text-sm font-medium">Style Guide</Link>
        <Link to="/admin" className="text-sm font-medium text-blue-600 hover:text-blue-800">Admin</Link>
      </div>
    </nav>
  );
}
