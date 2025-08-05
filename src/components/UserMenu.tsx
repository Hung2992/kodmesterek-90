import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Settings, LogOut, Crown, Star, Shield, CreditCard } from 'lucide-react';

interface UserProfile {
  display_name: string | null;
  avatar_url: string | null;
  current_level: number;
  current_rank: string;
  total_xp: number;
}

const UserMenu = () => {
  const { user, signOut, subscribed, subscription_tier, subscription_end } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('display_name, avatar_url, current_level, current_rank, total_xp')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching user profile:', error);
      } else {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const getRankIcon = (rank: string) => {
    switch (rank) {
      case 'legend':
        return <Crown className="h-3 w-3" />;
      case 'sage':
        return <Star className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'legend':
        return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
      case 'sage':
        return 'bg-purple-500/20 text-purple-500 border-purple-500/30';
      case 'master':
        return 'bg-blue-500/20 text-blue-500 border-blue-500/30';
      case 'explorer':
        return 'bg-green-500/20 text-green-500 border-green-500/30';
      default:
        return 'bg-gray-500/20 text-gray-500 border-gray-500/30';
    }
  };

  const getSubscriptionBadge = () => {
    if (!subscribed) {
      return (
        <Badge variant="outline" className="text-xs bg-gray-500/20 text-gray-500 border-gray-500/30">
          Ingyenes
        </Badge>
      );
    }
    
    switch (subscription_tier) {
      case 'Basic':
        return (
          <Badge variant="outline" className="text-xs bg-blue-500/20 text-blue-500 border-blue-500/30">
            <Shield className="h-3 w-3 mr-1" />
            Basic
          </Badge>
        );
      case 'Premium':
        return (
          <Badge variant="outline" className="text-xs bg-purple-500/20 text-purple-500 border-purple-500/30">
            <Crown className="h-3 w-3 mr-1" />
            Premium
          </Badge>
        );
      case 'Enterprise':
        return (
          <Badge variant="outline" className="text-xs bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
            <Star className="h-3 w-3 mr-1" />
            Enterprise
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs bg-primary/20 text-primary border-primary/30">
            Előfizető
          </Badge>
        );
    }
  };

  const formatSubscriptionEnd = () => {
    if (!subscription_end) return null;
    return new Date(subscription_end).toLocaleDateString('hu-HU');
  };

  if (!user) return null;

  const displayName = profile?.display_name || user.email?.split('@')[0] || 'User';
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            <AvatarImage 
              src={profile?.avatar_url || ''} 
              alt={displayName}
            />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          {profile && profile.current_level > 1 && (
            <Badge 
              variant="secondary" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs font-bold bg-primary text-primary-foreground"
            >
              {profile.current_level}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium leading-none">{displayName}</p>
              {profile && (
                <Badge 
                  variant="outline" 
                  className={`text-xs flex items-center gap-1 ${getRankColor(profile.current_rank)}`}
                >
                  {getRankIcon(profile.current_rank)}
                  {profile.current_rank}
                </Badge>
              )}
            </div>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
            {profile && (
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Szint {profile.current_level}</span>
                <span>{profile.total_xp} XP</span>
              </div>
            )}
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-muted-foreground">Előfizetés:</span>
              {getSubscriptionBadge()}
            </div>
            {subscribed && subscription_end && (
              <p className="text-xs text-muted-foreground">
                Lejárat: {formatSubscriptionEnd()}
              </p>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="cursor-pointer">
          <User className="mr-2 h-4 w-4" />
          <span>Profil</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          <span>Beállítások</span>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer">
          <Link to="/subscription">
            <CreditCard className="mr-2 h-4 w-4" />
            <span>Előfizetés kezelése</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="cursor-pointer text-destructive focus:text-destructive"
          onClick={signOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Kijelentkezés</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;