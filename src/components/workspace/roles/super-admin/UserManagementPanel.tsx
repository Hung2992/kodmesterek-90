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
  UserPlus, 
  Search, 
  Ban, 
  CheckCircle, 
  Key, 
  Shield, 
  MoreHorizontal,
  Mail,
  Trash2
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

interface User {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  roles: string[];
  is_banned: boolean;
}

const AVAILABLE_ROLES = [
  'super_admin',
  'admin', 
  'moderator',
  'hr_manager',
  'marketing',
  'accountant',
  'legal',
  'advisor',
  'partner',
  'investor',
  'contact_manager'
];

export const UserManagementPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      // Get all user roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) throw rolesError;

      // Get user profiles for display names
      const { data: profilesData } = await supabase
        .from('user_profiles')
        .select('user_id, display_name, created_at, last_activity');

      // Create profile map
      const profileMap: Record<string, any> = {};
      (profilesData || []).forEach((p: any) => {
        profileMap[p.user_id] = p;
      });

      // Group roles by user
      const userRolesMap: Record<string, string[]> = {};
      const uniqueUserIds = new Set<string>();
      (rolesData || []).forEach((r: any) => {
        if (!userRolesMap[r.user_id]) userRolesMap[r.user_id] = [];
        userRolesMap[r.user_id].push(r.role);
        uniqueUserIds.add(r.user_id);
      });

      const formattedUsers: User[] = Array.from(uniqueUserIds).map((userId) => ({
        id: userId,
        email: profileMap[userId]?.display_name || `User ${userId.substring(0, 8)}...`,
        created_at: profileMap[userId]?.created_at || new Date().toISOString(),
        last_sign_in_at: profileMap[userId]?.last_activity || null,
        roles: userRolesMap[userId] || [],
        is_banned: false
      }));

      setUsers(formattedUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Hiba a felhasználók betöltésekor');
    } finally {
      setLoading(false);
    }
  };

  const handleGrantRole = async () => {
    if (!selectedUser || !selectedRole) return;
    
    setActionLoading(true);
    try {
      const { error } = await supabase.rpc('grant_role', {
        target_user_id: selectedUser.id,
        target_role: selectedRole as any
      });

      if (error) throw error;

      toast.success(`${selectedRole} szerepkör hozzáadva`);
      setRoleDialogOpen(false);
      setSelectedRole('');
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || 'Hiba a szerepkör hozzáadásakor');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevokeRole = async (user: User, role: string) => {
    try {
      const { error } = await supabase.rpc('revoke_role', {
        target_user_id: user.id,
        target_role: role as any
      });

      if (error) throw error;

      toast.success(`${role} szerepkör eltávolítva`);
      fetchUsers();
    } catch (error: any) {
      toast.error(error.message || 'Hiba a szerepkör eltávolításakor');
    }
  };

  const handleResetPassword = async (user: User) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/auth?mode=reset`
      });

      if (error) throw error;

      toast.success('Jelszó visszaállító email elküldve');
    } catch (error: any) {
      toast.error(error.message || 'Hiba a jelszó visszaállításkor');
    }
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.roles.some(r => r.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Felhasználó kezelés</CardTitle>
            <CardDescription>Szerepkörök, tiltások és jelszó visszaállítás</CardDescription>
          </div>
          <Button onClick={() => toast.info('Új felhasználó meghívása...')}>
            <UserPlus className="h-4 w-4 mr-2" />
            Meghívás
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Keresés email vagy szerepkör alapján..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Szerepkörök</TableHead>
                <TableHead>Regisztráció</TableHead>
                <TableHead>Utolsó belépés</TableHead>
                <TableHead>Státusz</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Betöltés...
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nincs találat
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {user.roles.length > 0 ? (
                          user.roles.map((role) => (
                            <Badge 
                              key={role} 
                              variant={role === 'super_admin' ? 'destructive' : role === 'admin' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {role}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString('hu-HU')}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {user.last_sign_in_at 
                        ? new Date(user.last_sign_in_at).toLocaleDateString('hu-HU')
                        : 'Soha'}
                    </TableCell>
                    <TableCell>
                      {user.is_banned ? (
                        <Badge variant="destructive">Tiltva</Badge>
                      ) : (
                        <Badge variant="outline" className="text-green-600">Aktív</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedUser(user);
                            setRoleDialogOpen(true);
                          }}>
                            <Shield className="h-4 w-4 mr-2" />
                            Szerepkör hozzáadása
                          </DropdownMenuItem>
                          {user.roles.length > 0 && (
                            <>
                              <DropdownMenuSeparator />
                              {user.roles.map(role => (
                                <DropdownMenuItem 
                                  key={role}
                                  onClick={() => handleRevokeRole(user, role)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  {role} eltávolítása
                                </DropdownMenuItem>
                              ))}
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleResetPassword(user)}>
                            <Key className="h-4 w-4 mr-2" />
                            Jelszó visszaállítás
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast.info('Email küldése...')}>
                            <Mail className="h-4 w-4 mr-2" />
                            Email küldése
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => toast.warning('Felhasználó tiltása...')}
                            className="text-destructive"
                          >
                            <Ban className="h-4 w-4 mr-2" />
                            Felhasználó tiltása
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

        {/* Role Assignment Dialog */}
        <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Szerepkör hozzáadása</DialogTitle>
              <DialogDescription>
                {selectedUser?.email} felhasználóhoz új szerepkör rendelése
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Válassz szerepkört..." />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_ROLES.filter(r => !selectedUser?.roles.includes(r)).map(role => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>
                Mégse
              </Button>
              <Button onClick={handleGrantRole} disabled={!selectedRole || actionLoading}>
                {actionLoading ? 'Mentés...' : 'Hozzáadás'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};
