import React from 'react';
import { Button } from '@/components/ui/button';
import { Shield, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LicensePurchaseButtonProps {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
}

export const LicensePurchaseButton: React.FC<LicensePurchaseButtonProps> = ({
  variant = 'default',
  size = 'default',
  className = ''
}) => {
  return (
    <Button 
      asChild 
      variant={variant} 
      size={size}
      className={className}
    >
      <Link to="/license-purchase">
        <Shield className="mr-2 h-4 w-4" />
        Licenc vásárlás
      </Link>
    </Button>
  );
};

export const QuickPurchaseButton: React.FC<LicensePurchaseButtonProps> = ({
  variant = 'outline',
  size = 'sm',
  className = ''
}) => {
  return (
    <Button 
      asChild 
      variant={variant} 
      size={size}
      className={className}
    >
      <Link to="/license-purchase">
        <ShoppingCart className="mr-2 h-4 w-4" />
        Vásárlás
      </Link>
    </Button>
  );
};