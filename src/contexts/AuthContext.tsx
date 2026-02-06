import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { 
  parseSubscriberData, 
  parseSubscriptionStatus,
  SubscriberData 
} from '@/schemas/subscriber.schema';
interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  // Subscription data
  subscribed: boolean;
  subscription_tier: string | null;
  subscription_end: string | null;
  subscriptionLoading: boolean;
  subscriptionError: string | null;
  refreshSubscription: () => Promise<void>;
  // Role-based access control
  userRoles: string[];
  hasRole: (role: string) => boolean;
  rolesLoading: boolean;
  // Auth methods
  signUp: (email: string, password: string, metadata?: any, captchaToken?: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<{ error: any }>;
  signInWithGitHub: () => Promise<{ error: any }>;
  signInWithMicrosoft: () => Promise<{ error: any }>;
  signInWithApple: () => Promise<{ error: any }>;
  // Password reset & Magic link
  resetPassword: (email: string) => Promise<{ error: any }>;
  updatePassword: (newPassword: string) => Promise<{ error: any }>;
  signInWithMagicLink: (email: string) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Subscription state
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [subscription_tier, setSubscriptionTier] = useState<string | null>(null);
  const [subscription_end, setSubscriptionEnd] = useState<string | null>(null);
  const [subscriptionLoading, setSubscriptionLoading] = useState<boolean>(true);
  const [subscriptionError, setSubscriptionError] = useState<string | null>(null);

  // Role-based access control state
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [rolesLoading, setRolesLoading] = useState<boolean>(true);

  // Fetch user roles from database
  const fetchUserRoles = async (userId: string): Promise<void> => {
    try {
      setRolesLoading(true);
      const { data, error } = await supabase
        .rpc('get_user_roles', { _user_id: userId });
      
      if (error) {
        console.error('Error fetching user roles:', error);
        setUserRoles([]);
        return;
      }
      
      setUserRoles(data || []);
    } catch (error) {
      console.error('Error fetching user roles:', error);
      setUserRoles([]);
    } finally {
      setRolesLoading(false);
    }
  };

  // Check if user has a specific role
  const hasRole = (role: string): boolean => {
    return userRoles.includes(role);
  };

  // Fetch subscription data with type safety
  const fetchSubscriptionData = async (userEmail: string): Promise<void> => {
    try {
      setSubscriptionLoading(true);
      setSubscriptionError(null);

      // Try edge function first (preferred method) - use separate schema
      const { data: functionData, error: functionError } = await supabase.functions.invoke('check-subscription');
      
      if (!functionError && functionData) {
        const parsed = parseSubscriptionStatus(functionData);
        if (parsed) {
          setSubscribed(parsed.subscribed);
          setSubscriptionTier(parsed.subscription_tier);
          setSubscriptionEnd(parsed.subscription_end);
          return;
        }
      }

      // Fallback: direct query with proper typing
      const { data, error: fetchError } = await supabase
        .from('subscribers')
        .select('subscribed, subscription_tier, subscription_end')
        .eq('email', userEmail)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching subscription data:', fetchError);
        setSubscriptionError('Hiba történt az előfizetési adatok betöltésekor');
        toast({
          title: "Előfizetési hiba",
          description: "Nem sikerült betölteni az előfizetési adatokat",
          variant: "destructive",
        });
        return;
      }

      const parsed = parseSubscriberData(data);
      if (parsed) {
        setSubscribed(parsed.subscribed ?? false);
        setSubscriptionTier(parsed.subscription_tier);
        setSubscriptionEnd(parsed.subscription_end);
      } else {
        setSubscribed(false);
        setSubscriptionTier(null);
        setSubscriptionEnd(null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Váratlan hiba történt';
      console.error('Unexpected error:', err);
      setSubscriptionError(errorMessage);
    } finally {
      setSubscriptionLoading(false);
    }
  };

  const refreshSubscription = async () => {
    if (user?.email) {
      await fetchSubscriptionData(user.email);
    }
  };

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
        
        // Create user profile if it doesn't exist
        if (session?.user && event === 'SIGNED_IN') {
          setTimeout(async () => {
            await ensureUserProfile(session.user);
          }, 0);
        }
        
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch subscription and roles when user changes
  useEffect(() => {
    if (user?.email) {
      fetchSubscriptionData(user.email);
    } else {
      setSubscribed(false);
      setSubscriptionTier(null);
      setSubscriptionEnd(null);
      setSubscriptionLoading(false);
    }
  }, [user?.email]);

  // Fetch roles when user ID changes
  useEffect(() => {
    if (user?.id) {
      fetchUserRoles(user.id);
    } else {
      setUserRoles([]);
      setRolesLoading(false);
    }
  }, [user?.id]);

  // Set up real-time subscription listener
  useEffect(() => {
    if (!user?.email) return;

    const channel = supabase
      .channel('subscription-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'subscribers',
          filter: `email=eq.${user.email}`,
        },
        (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
          console.log('Subscription change detected:', payload.eventType);
          
          if (payload.eventType === 'DELETE') {
            setSubscribed(false);
            setSubscriptionTier(null);
            setSubscriptionEnd(null);
          } else {
            // Always parse through Zod for type safety
            const parsed = parseSubscriberData(payload.new);
            if (parsed) {
              setSubscribed(parsed.subscribed ?? false);
              setSubscriptionTier(parsed.subscription_tier);
              setSubscriptionEnd(parsed.subscription_end);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.email]);

  const ensureUserProfile = async (user: User) => {
    try {
      const { data: existingProfile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!existingProfile) {
        const { error } = await supabase
          .from('user_profiles')
          .insert({
            user_id: user.id,
            display_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            avatar_url: user.user_metadata?.avatar_url || null,
          });

        if (error) {
          console.error('Error creating user profile:', error);
        } else {
          console.log('User profile created successfully');
        }
      }
    } catch (error) {
      console.error('Error checking/creating user profile:', error);
    }
  };

  const signUp = async (email: string, password: string, metadata?: any, captchaToken?: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    // Build options - only include captchaToken if it's actually provided
    const options: any = {
      emailRedirectTo: redirectUrl,
      data: metadata,
    };
    
    // Only add captchaToken if CAPTCHA is enabled and token exists
    if (captchaToken) {
      options.captchaToken = captchaToken;
    }
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options,
    });

    if (error) {
      toast({
        title: "Regisztráció sikertelen",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Regisztráció sikeres!",
        description: "Ellenőrizd az email-ed a megerősítő linkért.",
      });
    }

    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast({
        title: "Bejelentkezés sikertelen",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Sikeres bejelentkezés!",
        description: "Üdvözlünk a rendszerben.",
      });
    }

    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Kijelentkezés sikertelen",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Sikeresen kijelentkeztél",
        description: "Viszlát!",
      });
    }
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`
      }
    });

    if (error) {
      toast({
        title: "Google bejelentkezés sikertelen",
        description: error.message,
        variant: "destructive",
      });
    }

    return { error };
  };

  const signInWithGitHub = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/`
      }
    });

    if (error) {
      toast({
        title: "GitHub bejelentkezés sikertelen",
        description: error.message,
        variant: "destructive",
      });
    }

    return { error };
  };

  const signInWithMicrosoft = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'azure',
      options: {
        redirectTo: `${window.location.origin}/`,
        scopes: 'email profile openid'
      }
    });

    if (error) {
      toast({
        title: "Microsoft bejelentkezés sikertelen",
        description: error.message,
        variant: "destructive",
      });
    }

    return { error };
  };

  const signInWithApple = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: `${window.location.origin}/`
      }
    });

    if (error) {
      toast({
        title: "Apple bejelentkezés sikertelen",
        description: error.message,
        variant: "destructive",
      });
    }

    return { error };
  };

  // Password reset - sends reset email
  const resetPassword = async (email: string) => {
    const redirectUrl = `${window.location.origin}/auth?mode=reset`;
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl,
    });

    if (error) {
      toast({
        title: "Jelszó visszaállítás sikertelen",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Email elküldve!",
        description: "Ellenőrizd az email fiókodat a visszaállító linkért.",
      });
    }

    return { error };
  };

  // Update password - for authenticated users or after reset
  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      toast({
        title: "Jelszó módosítás sikertelen",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Jelszó sikeresen módosítva!",
        description: "Mostantól az új jelszóval jelentkezhetsz be.",
      });
    }

    return { error };
  };

  // Magic link - passwordless login
  const signInWithMagicLink = async (email: string) => {
    const redirectUrl = `${window.location.origin}/`;
    
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrl,
      },
    });

    if (error) {
      toast({
        title: "Magic link küldés sikertelen",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Magic link elküldve!",
        description: "Ellenőrizd az email fiókodat a bejelentkezési linkért.",
      });
    }

    return { error };
  };

  const value = {
    user,
    session,
    loading,
    // Subscription data
    subscribed,
    subscription_tier,
    subscription_end,
    subscriptionLoading,
    subscriptionError,
    refreshSubscription,
    // Role-based access control
    userRoles,
    hasRole,
    rolesLoading,
    // Auth methods
    signUp,
    signIn,
    signOut,
    signInWithGoogle,
    signInWithGitHub,
    signInWithMicrosoft,
    signInWithApple,
    // Password reset & Magic link
    resetPassword,
    updatePassword,
    signInWithMagicLink,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};