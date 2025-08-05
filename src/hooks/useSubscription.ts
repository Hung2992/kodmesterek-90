import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface SubscriptionData {
  subscribed: boolean;
  subscription_tier: string | null;
  subscription_end: string | null;
  loading: boolean;
  error: string | null;
  refreshSubscription: () => Promise<void>;
}

export const useSubscription = (): SubscriptionData => {
  const { user } = useAuth();
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [subscriptionTier, setSubscriptionTier] = useState<string | null>(null);
  const [subscriptionEnd, setSubscriptionEnd] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscriptionData = async () => {
    if (!user?.email) {
      setSubscribed(false);
      setSubscriptionTier(null);
      setSubscriptionEnd(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // First try to get data from the check-subscription function
      const { data: functionData, error: functionError } = await supabase.functions.invoke('check-subscription');
      
      if (!functionError && functionData) {
        setSubscribed(functionData.subscribed || false);
        setSubscriptionTier(functionData.subscription_tier);
        setSubscriptionEnd(functionData.subscription_end);
        return;
      }

      // Fallback to direct database query
      const { data, error: fetchError } = await (supabase as any)
        .from('subscribers')
        .select('subscribed, subscription_tier, subscription_end')
        .eq('email', user.email)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching subscription data:', fetchError);
        setError('Hiba történt az előfizetési adatok betöltésekor');
        return;
      }

      if (data) {
        setSubscribed(data.subscribed || false);
        setSubscriptionTier(data.subscription_tier);
        setSubscriptionEnd(data.subscription_end);
      } else {
        // No subscription record found
        setSubscribed(false);
        setSubscriptionTier(null);
        setSubscriptionEnd(null);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Váratlan hiba történt');
    } finally {
      setLoading(false);
    }
  };

  const refreshSubscription = async () => {
    await fetchSubscriptionData();
  };

  // Initial fetch when user changes
  useEffect(() => {
    fetchSubscriptionData();
  }, [user?.email]);

  // Set up real-time subscription to listen for changes
  useEffect(() => {
    if (!user?.email) return;

    const channel = supabase
      .channel('subscription-changes')
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'subscribers',
          filter: `email=eq.${user.email}`,
        },
        (payload) => {
          console.log('Subscription change detected:', payload);
          
          if (payload.eventType === 'DELETE') {
            setSubscribed(false);
            setSubscriptionTier(null);
            setSubscriptionEnd(null);
          } else {
            const newData = payload.new as any;
            if (newData) {
              setSubscribed(newData.subscribed || false);
              setSubscriptionTier(newData.subscription_tier);
              setSubscriptionEnd(newData.subscription_end);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.email]);

  return {
    subscribed,
    subscription_tier: subscriptionTier,
    subscription_end: subscriptionEnd,
    loading,
    error,
    refreshSubscription,
  };
};