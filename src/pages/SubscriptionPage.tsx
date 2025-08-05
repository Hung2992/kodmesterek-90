import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PricingTable, CustomerPortal } from '@/components/subscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, CreditCard, Star } from 'lucide-react';

const SubscriptionPage: React.FC = () => {
  const { user, subscribed } = useAuth();

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center p-8">
            <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Bejelentkezés szükséges</h2>
            <p className="text-muted-foreground">
              Az előfizetés kezeléséhez először jelentkezz be.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Előfizetés kezelése</h1>
        <p className="text-muted-foreground">
          Kezeld az előfizetésedet és válassz a csomagjaink közül.
        </p>
      </div>

      <Tabs defaultValue={subscribed ? "manage" : "plans"} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="plans" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Csomagok
          </TabsTrigger>
          <TabsTrigger value="manage" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Kezelés
          </TabsTrigger>
        </TabsList>

        <TabsContent value="plans" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Válassz csomagot</CardTitle>
              <CardDescription>
                Válaszd ki a számodra legmegfelelőbb előfizetési csomagot.
                Bármikor módosíthatod vagy lemondhatod.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PricingTable />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage" className="space-y-6">
          <CustomerPortal />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SubscriptionPage;