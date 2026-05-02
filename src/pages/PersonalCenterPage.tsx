import React from 'react';
import PersonalFinanceCenter from '@/components/personal/PersonalFinanceCenter';

export default function PersonalCenterPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Személyes pénzügyi parancsközpont</h1>
        <p className="text-muted-foreground mt-1">Bevételek, befektetések és Stripe fizetések egy helyen.</p>
      </div>
      <PersonalFinanceCenter />
    </div>
  );
}
