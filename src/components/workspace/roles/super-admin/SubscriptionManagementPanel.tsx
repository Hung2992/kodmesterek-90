import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  CreditCard, 
  Search, 
  Gift, 
  Crown,
  Calendar,
  MoreHorizontal,
  XCircle,
  RefreshCw
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Label } from '@/components/ui/label';

interface Subscription {
  id: string;
  user_id: string;
  user_email: string;
  plan_name: string;
  plan_id: string;
  status: string;
  billing_cycle: string;
  current_period_end: string;
  is_lifetime: boolean;
}

interface Plan {
  id: string;
  name: string;
}

export const SubscriptionManagementPanel: React.FC = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [grantDialogOpen, setGrantDialogOpen] = useState(false);
  const [grantEmail, setGrantEmail] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [grantDuration, setGrantDuration] = useState<string>('lifetime');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch plans
      const { data: plansData } = await supabase
        .from('subscription_plans')
        .select('id, name')
        .order('name');

      setPlans(plansData || []);

      // Fetch subscriptions with user emails
      const { data: subsData, error } = await supabase
        .from('user_subscriptions')
        .select(`
          id,
          user_id,
          plan_id,
          status,
          billing_cycle,
          current_period_end,
          metadata,
          subscription_plans (name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get display names from user_profiles
      const userIds = [...new Set((subsData || []).map((s: any) => s.user_id))];
      
      let usersMap: Record<string, string> = {};
      if (userIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('user_profiles')
          .select('user_id, display_name')
          .in('user_id', userIds);
          
        if (profilesData) {
          (profilesData as any[]).forEach((u) => {
            usersMap[u.user_id] = u.display_name || `User ${u.user_id.substring(0, 8)}`;
          });
        }
      }

      const formatted: Subscription[] = (subsData || []).map((s: any) => ({
        id: s.id,
        user_id: s.user_id,
        user_email: usersMap[s.user_id] || 'N/A',
        plan_name: s.subscription_plans?.name || 'Unknown',
        plan_id: s.plan_id,
        status: s.status,
        billing_cycle: s.billing_cycle,
        current_period_end: s.current_period_end,
        is_lifetime: s.metadata?.lifetime === true || new Date(s.current_period_end).getFullYear() >= 2090
      }));

      setSubscriptions(formatted);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      toast.error('Hiba az előfizetések betöltésekor');
    } finally {
      setLoading(false);
    }
  };

  const handleGrantSubscription = async () => {
    if (!grantEmail || !selectedPlan) {
      toast.error('Kérlek töltsd ki az összes mezőt');
      return;
    }

    setActionLoading(true);
    try {
      // Find user by display_name from user_profiles
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('user_id, display_name')
        .or(`display_name.ilike.%${grantEmail}%,user_id.eq.${grantEmail}`)
        .limit(1)
        .single();

      if (!profileData) {
        toast.error('Felhasználó nem található. Add meg a user ID-t vagy display name-t.');
        setActionLoading(false);
        return;
      }

      const targetUserId = (profileData as any).user_id;

      const endDate = grantDuration === 'lifetime'
        ? '2099-12-31'
        : new Date(Date.now() + parseInt(grantDuration) * 30 * 24 * 60 * 60 * 1000).toISOString();

      // Check if user already has subscription
      const { data: existingSub } = await supabase
        .from('user_subscriptions')
        .select('id')
        .eq('user_id', targetUserId)
        .single();

      if (existingSub) {
        // Update existing
        const { error } = await supabase
          .from('user_subscriptions')
          .update({
            plan_id: selectedPlan,
            status: 'active',
            billing_cycle: grantDuration === 'lifetime' ? 'yearly' : 'monthly',
            current_period_end: endDate,
            metadata: { 
              lifetime: grantDuration === 'lifetime',
              granted_by: 'super_admin',
              granted_at: new Date().toISOString()
            }
          })
          .eq('id', existingSub.id);

        if (error) throw error;
      } else {
        // Create new
        const { error } = await supabase
          .from('user_subscriptions')
          .insert({
            user_id: targetUserId,
            plan_id: selectedPlan,
            status: 'active',
            billing_cycle: grantDuration === 'lifetime' ? 'yearly' : 'monthly',
            current_period_start: new Date().toISOString(),
            current_period_end: endDate,
            cancel_at_period_end: false,
            metadata: { 
              lifetime: grantDuration === 'lifetime',
              granted_by: 'super_admin',
              granted_at: new Date().toISOString()
            }
          });

        if (error) throw error;
      }

      toast.success('Előfizetés sikeresen hozzáadva');
      setGrantDialogOpen(false);
      setGrantEmail('');
      setSelectedPlan('');
      setGrantDuration('lifetime');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Hiba az előfizetés hozzáadásakor');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelSubscription = async (sub: Subscription) => {
    try {
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: 'canceled',
          canceled_at: new Date().toISOString()
        })
        .eq('id', sub.id);

      if (error) throw error;

      toast.success('Előfizetés visszavonva');
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Hiba a visszavonáskor');
    }
  };

  const handleExtendSubscription = async (sub: Subscription, months: number) => {
    try {
      const currentEnd = new Date(sub.current_period_end);
      const newEnd = new Date(currentEnd.getTime() + months * 30 * 24 * 60 * 60 * 1000);

      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          current_period_end: newEnd.toISOString(),
          status: 'active'
        })
        .eq('id', sub.id);

      if (error) throw error;

      toast.success(`Előfizetés meghosszabbítva ${months} hónappal`);
      fetchData();
    } catch (error: any) {
      toast.error(error.message || 'Hiba a meghosszabbításkor');
    }
  };

  const filteredSubs = subscriptions.filter(sub =>
    sub.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.plan_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string, isLifetime: boolean) => {
    if (isLifetime) {
      return <Badge className="bg-amber-500">Lifetime</Badge>;
    }
    switch (status) {
      case 'active':
        return <Badge variant="default" className="bg-green-500">Aktív</Badge>;
      case 'canceled':
        return <Badge variant="destructive">Visszavonva</Badge>;
      case 'past_due':
        return <Badge variant="outline" className="text-orange-500 border-orange-500">Lejárt</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Előfizetés kezelés
            </CardTitle>
            <CardDescription>
              Felhasználók előfizetéseinek módosítása, ingyenes hozzáférés
            </CardDescription>
          </div>
          <Button onClick={() => setGrantDialogOpen(true)}>
            <Gift className="h-4 w-4 mr-2" />
            Ingyenes hozzáférés
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Keresés email vagy csomag alapján..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Felhasználó</TableHead>
                <TableHead>Csomag</TableHead>
                <TableHead>Státusz</TableHead>
                <TableHead>Lejárat</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    Betöltés...
                  </TableCell>
                </TableRow>
              ) : filteredSubs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    Nincs találat
                  </TableCell>
                </TableRow>
              ) : (
                filteredSubs.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">{sub.user_email}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {sub.plan_name === 'Enterprise' && <Crown className="h-4 w-4 text-amber-500" />}
                        {sub.plan_name}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(sub.status, sub.is_lifetime)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {sub.is_lifetime 
                        ? 'Soha' 
                        : new Date(sub.current_period_end).toLocaleDateString('hu-HU')}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleExtendSubscription(sub, 1)}>
                            <Calendar className="h-4 w-4 mr-2" />
                            +1 hónap
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleExtendSubscription(sub, 3)}>
                            <Calendar className="h-4 w-4 mr-2" />
                            +3 hónap
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleExtendSubscription(sub, 12)}>
                            <Calendar className="h-4 w-4 mr-2" />
                            +1 év
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => fetchData()}>
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Frissítés
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleCancelSubscription(sub)}
                            className="text-destructive"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Visszavonás
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Grant Subscription Dialog */}
        <Dialog open={grantDialogOpen} onOpenChange={setGrantDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ingyenes előfizetés adása</DialogTitle>
              <DialogDescription>
                Adj ingyenes hozzáférést egy felhasználónak
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Felhasználó email</Label>
                <Input
                  placeholder="user@example.com"
                  value={grantEmail}
                  onChange={(e) => setGrantEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Csomag</Label>
                <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                  <SelectTrigger>
                    <SelectValue placeholder="Válassz csomagot..." />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map(plan => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Időtartam</Label>
                <Select value={grantDuration} onValueChange={setGrantDuration}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 hónap</SelectItem>
                    <SelectItem value="3">3 hónap</SelectItem>
                    <SelectItem value="6">6 hónap</SelectItem>
                    <SelectItem value="12">1 év</SelectItem>
                    <SelectItem value="lifetime">Lifetime (örökké)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setGrantDialogOpen(false)}>
                Mégse
              </Button>
              <Button onClick={handleGrantSubscription} disabled={actionLoading}>
                <Gift className="h-4 w-4 mr-2" />
                {actionLoading ? 'Mentés...' : 'Hozzáférés adása'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};
