/**
 * useHR - Hook for HR module operations
 * 
 * Manages time entries, leave requests, performance reviews, and payroll records
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Database } from '@/integrations/supabase/types';

// Types from Supabase
type TimeEntry = Database['public']['Tables']['time_entries']['Row'];
type TimeEntryInsert = Database['public']['Tables']['time_entries']['Insert'];
type LeaveRequest = Database['public']['Tables']['leave_requests']['Row'];
type LeaveRequestInsert = Database['public']['Tables']['leave_requests']['Insert'];
type LeaveBalance = Database['public']['Tables']['leave_balances']['Row'];
type PerformanceReview = Database['public']['Tables']['performance_reviews']['Row'];
type PerformanceReviewInsert = Database['public']['Tables']['performance_reviews']['Insert'];
type PayrollRecord = Database['public']['Tables']['payroll_records']['Row'];
type PayrollRecordInsert = Database['public']['Tables']['payroll_records']['Insert'];

// Re-export types
export type { TimeEntry, LeaveRequest, LeaveBalance, PerformanceReview, PayrollRecord };

// Hook
export const useHR = (organizationId?: string) => {
  const queryClient = useQueryClient();

  // Time Entries
  const timeEntriesQuery = useQuery({
    queryKey: ['time-entries', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('time_entries')
        .select('*')
        .order('date', { ascending: false });
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const createTimeEntry = useMutation({
    mutationFn: async (entry: TimeEntryInsert) => {
      const { data, error } = await supabase
        .from('time_entries')
        .insert(entry)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['time-entries'] });
      toast.success('Munkaidő rögzítve!');
    },
    onError: (error) => {
      toast.error(`Hiba: ${error.message}`);
    },
  });

  const clockIn = useMutation({
    mutationFn: async (userId: string) => {
      const now = new Date();
      const entry: TimeEntryInsert = {
        user_id: userId,
        date: now.toISOString().split('T')[0],
        start_time: now.toTimeString().split(' ')[0],
        status: 'in_progress',
        organization_id: organizationId,
      };
      const { data, error } = await supabase
        .from('time_entries')
        .insert(entry)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['time-entries'] });
      toast.success('Belépés rögzítve!');
    },
  });

  const clockOut = useMutation({
    mutationFn: async (entryId: string) => {
      const now = new Date();
      const { data, error } = await supabase
        .from('time_entries')
        .update({
          end_time: now.toTimeString().split(' ')[0],
          status: 'completed',
        })
        .eq('id', entryId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['time-entries'] });
      toast.success('Kilépés rögzítve!');
    },
  });

  // Leave Requests
  const leaveRequestsQuery = useQuery({
    queryKey: ['leave-requests', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('leave_requests')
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

  const createLeaveRequest = useMutation({
    mutationFn: async (request: LeaveRequestInsert) => {
      const { data, error } = await supabase
        .from('leave_requests')
        .insert(request)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      toast.success('Szabadság igény beküldve!');
    },
  });

  const approveLeaveRequest = useMutation({
    mutationFn: async ({ id, reviewerId, notes }: { id: string; reviewerId: string; notes?: string }) => {
      const { data, error } = await supabase
        .from('leave_requests')
        .update({
          status: 'approved',
          reviewed_by: reviewerId,
          reviewed_at: new Date().toISOString(),
          review_notes: notes,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-balances'] });
      toast.success('Szabadság jóváhagyva!');
    },
  });

  const rejectLeaveRequest = useMutation({
    mutationFn: async ({ id, reviewerId, notes }: { id: string; reviewerId: string; notes?: string }) => {
      const { data, error } = await supabase
        .from('leave_requests')
        .update({
          status: 'rejected',
          reviewed_by: reviewerId,
          reviewed_at: new Date().toISOString(),
          review_notes: notes,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave-requests'] });
      toast.info('Szabadság elutasítva');
    },
  });

  // Leave Balances
  const leaveBalancesQuery = useQuery({
    queryKey: ['leave-balances', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('leave_balances')
        .select('*')
        .eq('year', new Date().getFullYear());
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  // Performance Reviews
  const performanceReviewsQuery = useQuery({
    queryKey: ['performance-reviews', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('performance_reviews')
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

  const createPerformanceReview = useMutation({
    mutationFn: async (review: PerformanceReviewInsert) => {
      const { data, error } = await supabase
        .from('performance_reviews')
        .insert(review)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance-reviews'] });
      toast.success('Értékelés létrehozva!');
    },
  });

  const submitPerformanceReview = useMutation({
    mutationFn: async ({ id, ratings }: { id: string; ratings: Partial<PerformanceReview> }) => {
      const { data, error } = await supabase
        .from('performance_reviews')
        .update({
          ...ratings,
          status: 'submitted',
          submitted_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['performance-reviews'] });
      toast.success('Értékelés beküldve!');
    },
  });

  // Payroll Records
  const payrollRecordsQuery = useQuery({
    queryKey: ['payroll-records', organizationId],
    queryFn: async () => {
      let query = supabase
        .from('payroll_records')
        .select('*')
        .order('pay_period_start', { ascending: false });
      
      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const createPayrollRecord = useMutation({
    mutationFn: async (record: PayrollRecordInsert) => {
      const { data, error } = await supabase
        .from('payroll_records')
        .insert(record)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll-records'] });
      toast.success('Bérjegyzék létrehozva!');
    },
  });

  const processPayroll = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from('payroll_records')
        .update({
          status: 'processed',
          payment_date: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll-records'] });
      toast.success('Bérszámfejtés feldolgozva!');
    },
  });

  // Stats
  const hrStats = {
    totalTimeEntries: timeEntriesQuery.data?.length || 0,
    pendingLeaveRequests: leaveRequestsQuery.data?.filter(r => r.status === 'pending').length || 0,
    activeReviews: performanceReviewsQuery.data?.filter(r => r.status === 'draft' || r.status === 'in_progress').length || 0,
    pendingPayrolls: payrollRecordsQuery.data?.filter(r => r.status === 'pending').length || 0,
  };

  return {
    // Time Entries
    timeEntries: timeEntriesQuery.data || [],
    timeEntriesLoading: timeEntriesQuery.isLoading,
    createTimeEntry,
    clockIn,
    clockOut,

    // Leave Requests
    leaveRequests: leaveRequestsQuery.data || [],
    leaveRequestsLoading: leaveRequestsQuery.isLoading,
    createLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,

    // Leave Balances
    leaveBalances: leaveBalancesQuery.data || [],
    leaveBalancesLoading: leaveBalancesQuery.isLoading,

    // Performance Reviews
    performanceReviews: performanceReviewsQuery.data || [],
    performanceReviewsLoading: performanceReviewsQuery.isLoading,
    createPerformanceReview,
    submitPerformanceReview,

    // Payroll Records
    payrollRecords: payrollRecordsQuery.data || [],
    payrollRecordsLoading: payrollRecordsQuery.isLoading,
    createPayrollRecord,
    processPayroll,

    // Stats
    hrStats,
  };
};
