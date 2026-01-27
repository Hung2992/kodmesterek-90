import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export interface UserWithRoles {
  user_id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  roles: string[];
}

export interface AvailableRole {
  role_name: string;
  description: string;
  requires_super_admin: boolean;
  sort_order: number;
}

export interface RoleManagementState {
  users: UserWithRoles[];
  availableRoles: AvailableRole[];
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
}

export function useRoleManagement() {
  const { user, hasRole } = useAuth();
  const [state, setState] = useState<RoleManagementState>({
    users: [],
    availableRoles: [],
    loading: true,
    error: null,
    isAdmin: false,
    isSuperAdmin: false,
  });

  const isAdmin = hasRole('admin') || hasRole('super_admin');
  const isSuperAdmin = hasRole('super_admin');

  // Fetch all users with their roles
  const fetchUsersWithRoles = useCallback(async () => {
    if (!isAdmin) {
      setState(prev => ({ ...prev, loading: false, error: 'Nincs jogosultságod a felhasználók megtekintéséhez' }));
      return;
    }

    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      // Use type assertion since RPC may not be registered in types yet
      const { data, error } = await supabase.rpc('get_users_with_roles' as any);

      if (error) {
        console.error('Error fetching users with roles:', error);
        setState(prev => ({ ...prev, loading: false, error: error.message }));
        return;
      }

      const usersData = Array.isArray(data) ? data : [];
      setState(prev => ({
        ...prev,
        users: usersData.map((u: any) => ({
          user_id: u.user_id,
          email: u.email,
          display_name: u.display_name,
          avatar_url: u.avatar_url,
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at,
          roles: u.roles || [],
        })),
        loading: false,
      }));
    } catch (err) {
      console.error('Error:', err);
      setState(prev => ({ ...prev, loading: false, error: 'Váratlan hiba történt' }));
    }
  }, [isAdmin]);

  // Fetch available roles
  const fetchAvailableRoles = useCallback(async () => {
    try {
      // Use raw query since RPC may not be registered in types yet
      const { data, error } = await supabase.rpc('get_available_roles' as any);

      if (error) {
        console.error('Error fetching available roles:', error);
        return;
      }

      const rolesData = Array.isArray(data) ? data : [];
      setState(prev => ({
        ...prev,
        availableRoles: [...rolesData]
          .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((r: any) => ({
            role_name: r.role_name,
            description: r.description,
            requires_super_admin: r.requires_super_admin,
            sort_order: r.sort_order,
          })),
      }));
    } catch (err) {
      console.error('Error:', err);
    }
  }, []);

  // Grant a role to a user
  const grantRole = useCallback(async (targetUserId: string, role: string): Promise<boolean> => {
    if (!user?.id) {
      toast({
        title: "Hiba",
        description: "Nincs bejelentkezett felhasználó",
        variant: "destructive",
      });
      return false;
    }

    try {
      // Use type assertion since RPC parameters may differ from generated types
      const { data, error } = await supabase.rpc('grant_role' as any, {
        _target_user_id: targetUserId,
        _role: role,
      });

      if (error) {
        console.error('Error granting role:', error);
        toast({
          title: "Szerepkör hozzáadása sikertelen",
          description: error.message,
          variant: "destructive",
        });
        return false;
      }

      if (data === true) {
        toast({
          title: "Sikeres művelet",
          description: `A "${getRoleLabel(role)}" szerepkör hozzáadva`,
        });
        await fetchUsersWithRoles();
        return true;
      } else {
        toast({
          title: "Hiba",
          description: "Nincs jogosultságod ehhez a művelethez",
          variant: "destructive",
        });
        return false;
      }
    } catch (err) {
      console.error('Error:', err);
      toast({
        title: "Hiba",
        description: "Váratlan hiba történt",
        variant: "destructive",
      });
      return false;
    }
  }, [user?.id, fetchUsersWithRoles]);

  // Revoke a role from a user
  const revokeRole = useCallback(async (targetUserId: string, role: string): Promise<boolean> => {
    if (!user?.id) {
      toast({
        title: "Hiba",
        description: "Nincs bejelentkezett felhasználó",
        variant: "destructive",
      });
      return false;
    }

    try {
      // Use type assertion since RPC parameters may differ from generated types
      const { data, error } = await supabase.rpc('revoke_role' as any, {
        _target_user_id: targetUserId,
        _role: role,
      });

      if (error) {
        console.error('Error revoking role:', error);
        toast({
          title: "Szerepkör eltávolítása sikertelen",
          description: error.message,
          variant: "destructive",
        });
        return false;
      }

      if (data === true) {
        toast({
          title: "Sikeres művelet",
          description: `A "${getRoleLabel(role)}" szerepkör eltávolítva`,
        });
        await fetchUsersWithRoles();
        return true;
      } else {
        toast({
          title: "Hiba",
          description: "Nincs jogosultságod ehhez a művelethez, vagy a művelet nem engedélyezett",
          variant: "destructive",
        });
        return false;
      }
    } catch (err) {
      console.error('Error:', err);
      toast({
        title: "Hiba",
        description: "Váratlan hiba történt",
        variant: "destructive",
      });
      return false;
    }
  }, [user?.id, fetchUsersWithRoles]);

  // Initialize
  useEffect(() => {
    setState(prev => ({ ...prev, isAdmin, isSuperAdmin }));
    if (isAdmin) {
      fetchUsersWithRoles();
      fetchAvailableRoles();
    } else {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, [isAdmin, isSuperAdmin, fetchUsersWithRoles, fetchAvailableRoles]);

  return {
    ...state,
    grantRole,
    revokeRole,
    refetch: fetchUsersWithRoles,
  };
}

// Helper function for role labels
export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Adminisztrátor',
    moderator: 'Moderátor',
    marketing: 'Marketing',
    accountant: 'Könyvelő',
    legal: 'Jogi',
    advisor: 'Tanácsadó',
    partner: 'Partner',
    investor: 'Befektető',
    contact_manager: 'Kapcsolattartó',
    user: 'Felhasználó',
  };
  return labels[role] || role;
}

// Helper function for role colors
export function getRoleColor(role: string): string {
  const colors: Record<string, string> = {
    super_admin: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    moderator: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    marketing: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
    accountant: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
    legal: 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300',
    advisor: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
    partner: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
    investor: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    contact_manager: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
    user: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  };
  return colors[role] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
}

// Role hierarchy for visualization
export const ROLE_HIERARCHY = {
  levels: [
    {
      name: 'Legmagasabb jogosultság',
      roles: ['super_admin'],
      color: 'red',
    },
    {
      name: 'Adminisztráció',
      roles: ['admin', 'moderator'],
      color: 'purple',
    },
    {
      name: 'Speciális szerepkörök',
      roles: ['marketing', 'accountant', 'legal', 'advisor'],
      color: 'blue',
    },
    {
      name: 'Külső partnerek',
      roles: ['partner', 'investor', 'contact_manager'],
      color: 'indigo',
    },
    {
      name: 'Alap felhasználó',
      roles: ['user'],
      color: 'gray',
    },
  ],
};
