/**
 * useMarketing - Hook for Marketing module operations
 * 
 * Manages email campaigns and subscribers
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

// Types from Supabase
type EmailCampaign = Database['public']['Tables']['email_campaigns']['Row'];
type EmailCampaignInsert = Database['public']['Tables']['email_campaigns']['Insert'];
type CampaignSubscriber = Database['public']['Tables']['email_campaign_subscribers']['Row'];
type CampaignSubscriberInsert = Database['public']['Tables']['email_campaign_subscribers']['Insert'];

// Re-export types
export type { EmailCampaign, CampaignSubscriber };

// Hook
export const useMarketing = (organizationId?: string) => {
  const queryClient = useQueryClient();

  // Email Campaigns
  const campaignsQuery = useQuery({
    queryKey: ['email-campaigns', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('email_campaigns')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const createCampaign = useMutation({
    mutationFn: async (campaign: EmailCampaignInsert) => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .insert({
          ...campaign,
          status: 'draft',
          total_recipients: 0,
          sent_count: 0,
          delivered_count: 0,
          opened_count: 0,
          clicked_count: 0,
          bounced_count: 0,
          unsubscribed_count: 0,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] });
      toast.success('Kampány létrehozva!');
    },
  });

  const updateCampaign = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<EmailCampaign> & { id: string }) => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] });
      toast.success('Kampány frissítve!');
    },
  });

  const scheduleCampaign = useMutation({
    mutationFn: async ({ id, scheduledAt }: { id: string; scheduledAt: string }) => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .update({
          status: 'scheduled',
          scheduled_at: scheduledAt,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] });
      toast.success('Kampány ütemezve!');
    },
  });

  const sendCampaign = useMutation({
    mutationFn: async (id: string) => {
      // In a real app, this would trigger an edge function to send emails
      const { data, error } = await supabase
        .from('email_campaigns')
        .update({
          status: 'sending',
          sent_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] });
      toast.success('Kampány küldése megkezdve!');
    },
  });

  const cancelCampaign = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('email_campaigns')
        .update({
          status: 'cancelled',
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] });
      toast.info('Kampány törölve');
    },
  });

  const duplicateCampaign = useMutation({
    mutationFn: async (campaign: EmailCampaign) => {
      const newCampaign: EmailCampaignInsert = {
        name: `${campaign.name} (másolat)`,
        subject: campaign.subject,
        content: campaign.content,
        content_html: campaign.content_html,
        from_name: campaign.from_name,
        from_email: campaign.from_email,
        tags: campaign.tags,
        created_by: campaign.created_by,
        organization_id: campaign.organization_id,
        status: 'draft',
        total_recipients: 0,
        sent_count: 0,
        delivered_count: 0,
        opened_count: 0,
        clicked_count: 0,
        bounced_count: 0,
        unsubscribed_count: 0,
      };
      const { data, error } = await supabase
        .from('email_campaigns')
        .insert(newCampaign)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] });
      toast.success('Kampány duplikálva!');
    },
  });

  // Campaign Subscribers
  const getSubscribers = (campaignId: string) => {
    return useQuery({
      queryKey: ['campaign-subscribers', campaignId],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('email_campaign_subscribers')
          .select('*')
          .eq('campaign_id', campaignId)
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        return data;
      },
    });
  };

  const addSubscribers = useMutation({
    mutationFn: async ({ campaignId, emails }: { campaignId: string; emails: string[] }) => {
      const subscribers: CampaignSubscriberInsert[] = emails.map(email => ({
        campaign_id: campaignId,
        email,
        status: 'pending',
      }));
      
      const { data, error } = await supabase
        .from('email_campaign_subscribers')
        .insert(subscribers)
        .select();
      if (error) throw error;

      // Update total recipients count
      await supabase
        .from('email_campaigns')
        .update({
          total_recipients: emails.length,
        })
        .eq('id', campaignId);

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['campaign-subscribers', variables.campaignId] });
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] });
      toast.success('Feliratkozók hozzáadva!');
    },
  });

  // Stats
  const marketingStats = {
    totalCampaigns: campaignsQuery.data?.length || 0,
    draftCampaigns: campaignsQuery.data?.filter(c => c.status === 'draft').length || 0,
    sentCampaigns: campaignsQuery.data?.filter(c => c.status === 'sent').length || 0,
    scheduledCampaigns: campaignsQuery.data?.filter(c => c.status === 'scheduled').length || 0,
    totalSent: campaignsQuery.data?.reduce((sum, c) => sum + (c.sent_count || 0), 0) || 0,
    totalOpened: campaignsQuery.data?.reduce((sum, c) => sum + (c.opened_count || 0), 0) || 0,
    totalClicked: campaignsQuery.data?.reduce((sum, c) => sum + (c.clicked_count || 0), 0) || 0,
    avgOpenRate: campaignsQuery.data?.filter(c => c.open_rate)
      .reduce((sum, c, _, arr) => sum + (c.open_rate || 0) / arr.length, 0) || 0,
    avgClickRate: campaignsQuery.data?.filter(c => c.click_rate)
      .reduce((sum, c, _, arr) => sum + (c.click_rate || 0) / arr.length, 0) || 0,
  };

  return {
    // Campaigns
    campaigns: campaignsQuery.data || [],
    campaignsLoading: campaignsQuery.isLoading,
    createCampaign,
    updateCampaign,
    scheduleCampaign,
    sendCampaign,
    cancelCampaign,
    duplicateCampaign,

    // Subscribers
    getSubscribers,
    addSubscribers,

    // Stats
    marketingStats,
  };
};
