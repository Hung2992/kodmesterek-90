import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { SubscriptionSummary } from '@/components/subscription/SubscriptionSummary';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Mail, Shield, Settings, Trophy, Activity } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { validateDisplayName } from '@/schemas/profile.schema';

const AccountPage: React.FC = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [displayName, setDisplayName] = React.useState('');
  const [displayNameError, setDisplayNameError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching profile:', error);
        return;
      }

      if (data) {
        setProfile(data);
        setDisplayName(data.display_name || '');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  // Validate display name on change
  const handleDisplayNameChange = (value: string) => {
    setDisplayName(value);
    
    // Only validate if there's input
    if (value.trim()) {
      const validation = validateDisplayName(value);
      setDisplayNameError(validation.success ? null : validation.error || null);
    } else {
      setDisplayNameError(null);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    
    // Validate before saving
    const trimmedName = displayName.trim();
    if (trimmedName) {
      const validation = validateDisplayName(trimmedName);
      if (!validation.success) {
        toast({
          title: "Érvénytelen név",
          description: validation.error,
          variant: "destructive",
        });
        return;
      }
    }
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          user_id: user.id,
          display_name: trimmedName || null,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        });

      if (error) {
        // Handle database constraint errors
        if (error.message.includes('display_name_valid')) {
          toast({
            title: "Érvénytelen név",
            description: "A megjelenítendő név 1-50 karakter között kell legyen.",
            variant: "destructive",
          });
          return;
        }
        
        toast({
          title: "Hiba történt",
          description: "Nem sikerült menteni a változásokat.",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Siker",
        description: "A profil sikeresen frissítve.",
      });
      
      await fetchProfile();
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Váratlan hiba",
        description: "Kérjük próbáld újra később.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'legend': return 'text-purple-600';
      case 'sage': return 'text-blue-600';
      case 'master': return 'text-green-600';
      case 'explorer': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <Card className="max-w-md mx-auto">
            <CardContent className="text-center p-8">
              <User className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">Bejelentkezés szükséges</h2>
              <p className="text-muted-foreground">
                A fiók megtekintéséhez először jelentkezz be.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Fiók beállítások</h1>
          <p className="text-muted-foreground">
            Kezeld a fiókod adatait és előfizetésed.
          </p>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Profil
            </TabsTrigger>
            <TabsTrigger value="subscription" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Előfizetés
            </TabsTrigger>
            <TabsTrigger value="activity" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Aktivitás
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Profile Overview */}
              <Card className="md:col-span-1">
                <CardHeader className="text-center">
                  <Avatar className="h-24 w-24 mx-auto mb-4">
                    <AvatarImage src={profile?.avatar_url || ''} />
                    <AvatarFallback className="text-lg">
                      {(profile?.display_name || user.email?.split('@')[0] || 'U')[0].toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-xl">
                    {profile?.display_name || user.email?.split('@')[0] || 'Felhasználó'}
                  </CardTitle>
                  <CardDescription className="flex items-center justify-center gap-1">
                    <Mail className="h-3 w-3" />
                    {user.email}
                  </CardDescription>
                </CardHeader>
                {profile && (
                  <CardContent className="space-y-3">
                    <div className="text-center space-y-2">
                      <Badge variant="secondary" className="flex items-center gap-1 justify-center">
                        <Trophy className="h-3 w-3" />
                        Szint {profile.current_level}
                      </Badge>
                      <Badge 
                        variant="outline" 
                        className={`flex items-center gap-1 justify-center ${getRankColor(profile.current_rank)}`}
                      >
                        {profile.current_rank}
                      </Badge>
                      <p className="text-sm text-muted-foreground">
                        {profile.total_xp} XP összesen
                      </p>
                    </div>
                  </CardContent>
                )}
              </Card>

              {/* Profile Settings */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Profil beállítások</CardTitle>
                  <CardDescription>
                    Frissítsd a profil adataidat
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Megjelenítendő név</Label>
                    <Input
                      id="displayName"
                      value={displayName}
                      onChange={(e) => handleDisplayNameChange(e.target.value)}
                      placeholder="Add meg a neved"
                      maxLength={50}
                      className={displayNameError ? 'border-destructive' : ''}
                    />
                    {displayNameError && (
                      <p className="text-xs text-destructive">{displayNameError}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Max 50 karakter. Betűk, számok, szóközök, pontok engedélyezettek.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email">Email cím</Label>
                    <Input
                      id="email"
                      value={user.email || ''}
                      disabled
                      className="bg-muted"
                    />
                    <p className="text-xs text-muted-foreground">
                      Az email cím nem módosítható
                    </p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={saving || loading}
                    >
                      {saving ? 'Mentés...' : 'Változások mentése'}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleSignOut}
                    >
                      Kijelentkezés
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="subscription" className="space-y-6">
            <SubscriptionSummary />
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Aktivitási napló</CardTitle>
                <CardDescription>
                  A legutóbbi tevékenységeid és teljesítményed
                </CardDescription>
              </CardHeader>
              <CardContent>
                {profile ? (
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-muted/50 rounded-lg">
                      <div className="text-2xl font-bold text-primary">
                        {profile.total_xp}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Összes XP
                      </div>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {profile.weekly_xp}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Heti XP
                      </div>
                    </div>
                    <div className="text-center p-4 bg-muted/50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {profile.daily_streak}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Napi sorozat
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    Aktivitási adatok betöltése...
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AccountPage;