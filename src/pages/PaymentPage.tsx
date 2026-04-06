import React from 'react';
import { PaymentDashboard } from '@/components/payment';

const PaymentPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Fizetési rendszer</h1>
        <p className="text-muted-foreground">
          Mock fizetési szimulátor – teszt tranzakciók, visszatérítések és audit napló.
        </p>
      </div>
      <PaymentDashboard />
    </div>
  );
};

export default PaymentPage;
