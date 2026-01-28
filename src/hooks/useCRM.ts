/**
 * useCRM - Hook for CRM & Sales module operations
 * 
 * Manages contacts, leads, deals, and activities
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

// Types from Supabase
type CRMContact = Database['public']['Tables']['crm_contacts']['Row'];
type CRMContactInsert = Database['public']['Tables']['crm_contacts']['Insert'];
type CRMLead = Database['public']['Tables']['crm_leads']['Row'];
type CRMLeadInsert = Database['public']['Tables']['crm_leads']['Insert'];
type CRMDeal = Database['public']['Tables']['crm_deals']['Row'];
type CRMDealInsert = Database['public']['Tables']['crm_deals']['Insert'];
type CRMActivity = Database['public']['Tables']['crm_activities']['Row'];
type CRMActivityInsert = Database['public']['Tables']['crm_activities']['Insert'];

// Re-export types
export type { CRMContact, CRMLead, CRMDeal, CRMActivity };

// Extended types with joins
export interface CRMLeadWithContact extends CRMLead {
  contact?: CRMContact | null;
}

export interface CRMDealWithRelations extends CRMDeal {
  contact?: CRMContact | null;
  lead?: CRMLead | null;
}

// Deal stages
export const DEAL_STAGES = [
  { id: 'qualification', label: 'Kvalifikáció', color: 'bg-slate-500' },
  { id: 'proposal', label: 'Ajánlat', color: 'bg-blue-500' },
  { id: 'negotiation', label: 'Tárgyalás', color: 'bg-amber-500' },
  { id: 'closed_won', label: 'Megnyert', color: 'bg-green-500' },
  { id: 'closed_lost', label: 'Elveszett', color: 'bg-red-500' },
];

// Lead statuses
export const LEAD_STATUSES = [
  { id: 'new', label: 'Új', color: 'bg-blue-500' },
  { id: 'contacted', label: 'Kontaktálva', color: 'bg-amber-500' },
  { id: 'qualified', label: 'Kvalifikált', color: 'bg-green-500' },
  { id: 'lost', label: 'Elveszett', color: 'bg-red-500' },
  { id: 'converted', label: 'Konvertált', color: 'bg-purple-500' },
];

// Hook
export const useCRM = (organizationId?: string) => {
  const queryClient = useQueryClient();

  // Contacts
  const contactsQuery = useQuery({
    queryKey: ['crm-contacts', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('crm_contacts')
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

  const createContact = useMutation({
    mutationFn: async (contact: CRMContactInsert) => {
      const { data, error } = await supabase
        .from('crm_contacts')
        .insert(contact)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Kapcsolat létrehozva!');
    },
  });

  const updateContact = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CRMContact> & { id: string }) => {
      const { data, error } = await supabase
        .from('crm_contacts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Kapcsolat frissítve!');
    },
  });

  // Leads
  const leadsQuery = useQuery({
    queryKey: ['crm-leads', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('crm_leads')
        .select(`
          *,
          contact:crm_contacts(*)
        `)
        .order('created_at', { ascending: false });
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as CRMLeadWithContact[];
    },
  });

  const createLead = useMutation({
    mutationFn: async (lead: CRMLeadInsert) => {
      const { data, error } = await supabase
        .from('crm_leads')
        .insert(lead)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-leads'] });
      toast.success('Lead létrehozva!');
    },
  });

  const updateLead = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CRMLead> & { id: string }) => {
      const { data, error } = await supabase
        .from('crm_leads')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-leads'] });
      toast.success('Lead frissítve!');
    },
  });

  const convertLeadToDeal = useMutation({
    mutationFn: async ({ leadId, dealData }: { leadId: string; dealData: CRMDealInsert }) => {
      // Create deal
      const { data: deal, error: dealError } = await supabase
        .from('crm_deals')
        .insert({
          ...dealData,
          lead_id: leadId,
          stage: 'qualification',
        })
        .select()
        .single();
      if (dealError) throw dealError;

      // Update lead
      const { error: leadError } = await supabase
        .from('crm_leads')
        .update({
          status: 'converted',
          converted_at: new Date().toISOString(),
          converted_to_deal_id: deal.id,
        })
        .eq('id', leadId);
      if (leadError) throw leadError;

      return deal;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-leads'] });
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      toast.success('Lead konvertálva deal-lé!');
    },
  });

  // Deals
  const dealsQuery = useQuery({
    queryKey: ['crm-deals', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('crm_deals')
        .select(`
          *,
          contact:crm_contacts(*),
          lead:crm_leads(*)
        `)
        .order('created_at', { ascending: false });
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as CRMDealWithRelations[];
    },
  });

  const createDeal = useMutation({
    mutationFn: async (deal: CRMDealInsert) => {
      const { data, error } = await supabase
        .from('crm_deals')
        .insert(deal)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      toast.success('Deal létrehozva!');
    },
  });

  const updateDeal = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<CRMDeal> & { id: string }) => {
      const { data, error } = await supabase
        .from('crm_deals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      toast.success('Deal frissítve!');
    },
  });

  const moveDealStage = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      const updates: Partial<CRMDeal> = { stage };
      
      if (stage === 'closed_won' || stage === 'closed_lost') {
        updates.actual_close_date = new Date().toISOString();
      }
      
      const { data, error } = await supabase
        .from('crm_deals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['crm-deals'] });
      const stageLabel = DEAL_STAGES.find(s => s.id === data.stage)?.label || data.stage;
      toast.success(`Deal átmozgatva: ${stageLabel}`);
    },
  });

  // Activities
  const activitiesQuery = useQuery({
    queryKey: ['crm-activities', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('crm_activities')
        .select('*')
        .order('scheduled_at', { ascending: true });
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const createActivity = useMutation({
    mutationFn: async (activity: CRMActivityInsert) => {
      const { data, error } = await supabase
        .from('crm_activities')
        .insert(activity)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-activities'] });
      toast.success('Tevékenység létrehozva!');
    },
  });

  const completeActivity = useMutation({
    mutationFn: async ({ id, outcome }: { id: string; outcome?: string }) => {
      const { data, error } = await supabase
        .from('crm_activities')
        .update({
          is_completed: true,
          completed_at: new Date().toISOString(),
          outcome,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-activities'] });
      toast.success('Tevékenység befejezve!');
    },
  });

  // Pipeline stats
  const pipelineStats = DEAL_STAGES.map(stage => ({
    ...stage,
    count: dealsQuery.data?.filter(d => d.stage === stage.id).length || 0,
    value: dealsQuery.data?.filter(d => d.stage === stage.id)
      .reduce((sum, d) => sum + (d.value || 0), 0) || 0,
  }));

  // Stats
  const crmStats = {
    totalContacts: contactsQuery.data?.length || 0,
    activeLeads: leadsQuery.data?.filter(l => !['lost', 'converted'].includes(l.status || '')).length || 0,
    openDeals: dealsQuery.data?.filter(d => !['closed_won', 'closed_lost'].includes(d.stage || '')).length || 0,
    pipelineValue: dealsQuery.data?.filter(d => !['closed_won', 'closed_lost'].includes(d.stage || ''))
      .reduce((sum, d) => sum + (d.value || 0) * ((d.probability || 0) / 100), 0) || 0,
    wonThisMonth: dealsQuery.data?.filter(d => 
      d.stage === 'closed_won' && 
      d.actual_close_date && 
      new Date(d.actual_close_date).getMonth() === new Date().getMonth()
    ).reduce((sum, d) => sum + (d.value || 0), 0) || 0,
    upcomingActivities: activitiesQuery.data?.filter(a => 
      !a.is_completed && 
      a.scheduled_at && 
      new Date(a.scheduled_at) > new Date()
    ).length || 0,
  };

  return {
    // Contacts
    contacts: contactsQuery.data || [],
    contactsLoading: contactsQuery.isLoading,
    createContact,
    updateContact,

    // Leads
    leads: leadsQuery.data || [],
    leadsLoading: leadsQuery.isLoading,
    createLead,
    updateLead,
    convertLeadToDeal,

    // Deals
    deals: dealsQuery.data || [],
    dealsLoading: dealsQuery.isLoading,
    createDeal,
    updateDeal,
    moveDealStage,

    // Activities
    activities: activitiesQuery.data || [],
    activitiesLoading: activitiesQuery.isLoading,
    createActivity,
    completeActivity,

    // Stats
    crmStats,
    pipelineStats,
  };
};
