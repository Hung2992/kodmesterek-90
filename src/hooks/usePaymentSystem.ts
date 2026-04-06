import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PaymentResult {
  success: boolean;
  payment?: {
    id: string;
    payment_intent_id: string;
    status: string;
    amount: number;
    currency: string;
    error_message?: string;
  };
  error?: string;
}

export interface PaymentEvent {
  id: string;
  event_type: string;
  provider: string;
  payment_intent_id: string;
  amount: number;
  currency: string;
  status: string;
  method: string;
  description: string;
  metadata: Record<string, unknown>;
  error_message: string | null;
  created_at: string;
}

export interface AuditEntry {
  id: string;
  payment_event_id: string;
  previous_status: string | null;
  new_status: string;
  reason: string;
  provider: string;
  amount: number;
  currency: string;
  audit_hash: string;
  created_at: string;
}

type PaymentMode = 'mock' | 'stripe';

export function usePaymentSystem(mode: PaymentMode = 'mock') {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const createPayment = async (params: {
    amount: number;
    currency?: string;
    method?: string;
    description: string;
    cardNumber?: string;
    metadata?: Record<string, unknown>;
  }): Promise<PaymentResult> => {
    if (!user) {
      toast.error('Bejelentkezés szükséges');
      return { success: false, error: 'Not authenticated' };
    }

    setLoading(true);
    try {
      if (mode === 'mock') {
        const { data, error } = await supabase.functions.invoke('mock-payment', {
          body: { action: 'create-payment', ...params },
        });
        if (error) throw new Error(error.message);
        if (data.success) {
          toast.success(`Fizetés sikeres: ${params.amount} ${params.currency || 'HUF'}`);
        } else {
          toast.error(`Fizetés sikertelen: ${data.payment?.error_message || 'Ismeretlen hiba'}`);
        }
        return data;
      } else {
        // Stripe mode - redirect to checkout
        const { data, error } = await supabase.functions.invoke('create-checkout-session', {
          body: params,
        });
        if (error) throw new Error(error.message);
        if (data?.url) {
          window.open(data.url, '_blank');
          return { success: true };
        }
        throw new Error('No checkout URL');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Fizetési hiba';
      toast.error(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const refundPayment = async (paymentId: string, reason?: string): Promise<boolean> => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('mock-payment', {
        body: { action: 'refund', paymentId, reason },
      });
      if (error) throw new Error(error.message);
      if (data.success) toast.success('Visszatérítés sikeres');
      return data.success;
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Visszatérítési hiba');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const listPayments = async (filterStatus?: string): Promise<PaymentEvent[]> => {
    try {
      const { data, error } = await supabase.functions.invoke('mock-payment', {
        body: { action: 'list', status: filterStatus },
      });
      if (error) throw new Error(error.message);
      return data.payments ?? [];
    } catch {
      return [];
    }
  };

  const getAuditTrail = async (paymentId?: string): Promise<AuditEntry[]> => {
    try {
      const { data, error } = await supabase.functions.invoke('mock-payment', {
        body: { action: 'audit', paymentId },
      });
      if (error) throw new Error(error.message);
      return data.audit_trail ?? [];
    } catch {
      return [];
    }
  };

  return { createPayment, refundPayment, listPayments, getAuditTrail, loading };
}
