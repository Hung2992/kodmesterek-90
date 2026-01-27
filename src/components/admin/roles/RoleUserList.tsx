import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, X, MoreHorizontal, ShieldCheck, ShieldAlert, Loader2 } from 'lucide-react';
import { UserWithRoles, AvailableRole, getRoleLabel, getRoleColor } from '@/hooks/useRoleManagement';
import { useAuth } from '@/contexts/AuthContext';

interface RoleUserListProps {
  users: UserWithRoles[];
  availableRoles: AvailableRole[];
  isSuperAdmin: boolean;
  onGrantRole: (userId: string, role: string) => Promise<boolean>;
  onRevokeRole: (userId: string, role: string) => Promise<boolean>;
}

export function RoleUserList({
  users,
  availableRoles,
  isSuperAdmin,
  onGrantRole,
  onRevokeRole,
}: RoleUserListProps) {
  const { user: currentUser } = useAuth();
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    action: 'grant' | 'revoke';
    userId: string;
    role: string;
    userName: string;
  } | null>(null);

  const handleGrantRole = async (userId: string, role: string) => {
    setLoadingAction(`${userId}-${role}`);
    await onGrantRole(userId, role);
    setLoadingAction(null);
  };

  const handleRevokeRole = async (userId: string, role: string) => {
    setLoadingAction(`${userId}-${role}`);
    await onRevokeRole(userId, role);
    setLoadingAction(null);
    setConfirmDialog(null);
  };

  const confirmRevoke = (userId: string, role: string, userName: string) => {
    setConfirmDialog({
      open: true,
      action: 'revoke',
      userId,
      role,
      userName,
    });
  };

  const canManageRole = (role: string): boolean => {
    const roleInfo = availableRoles.find(r => r.role_name === role);
    if (!roleInfo) return false;
    if (roleInfo.requires_super_admin && !isSuperAdmin) return false;
    return true;
  };

  const getAvailableRolesToGrant = (userRoles: string[]): AvailableRole[] => {
    return availableRoles
      .filter(role => !userRoles.includes(role.role_name))
      .filter(role => canManageRole(role.role_name));
  };

  const getInitials = (name: string | null, email: string): string => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return email.slice(0, 2).toUpperCase();
  };

  const isCurrentUser = (userId: string): boolean => {
    return currentUser?.id === userId;
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]"></TableHead>
              <TableHead>Felhasználó</TableHead>
              <TableHead>Szerepkörök</TableHead>
              <TableHead>Regisztráció</TableHead>
              <TableHead>Utolsó belépés</TableHead>
              <TableHead className="text-right">Műveletek</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.user_id} className={isCurrentUser(user.user_id) ? 'bg-muted/50' : ''}>
                <TableCell>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatar_url || undefined} alt={user.display_name || user.email} />
                    <AvatarFallback className="text-xs">
                      {getInitials(user.display_name, user.email)}
                    </AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {user.display_name || 'Névtelen felhasználó'}
                      {isCurrentUser(user.user_id) && (
                        <Badge variant="outline" className="ml-2 text-xs">Te</Badge>
                      )}
                    </span>
                    <span className="text-sm text-muted-foreground">{user.email}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {user.roles.length > 0 ? (
                      user.roles.map((role) => (
                        <Badge
                          key={role}
                          className={`${getRoleColor(role)} flex items-center gap-1`}
                        >
                          {getRoleLabel(role)}
                          {canManageRole(role) && !isCurrentUser(user.user_id) && (
                            <button
                              onClick={() => confirmRevoke(user.user_id, role, user.display_name || user.email)}
                              className="ml-1 hover:bg-black/10 rounded-full p-0.5"
                              disabled={loadingAction === `${user.user_id}-${role}`}
                            >
                              {loadingAction === `${user.user_id}-${role}` ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <X className="h-3 w-3" />
                              )}
                            </button>
                          )}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">Nincs szerepkör</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {new Date(user.created_at).toLocaleDateString('hu-HU')}
                  </span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {user.last_sign_in_at
                      ? new Date(user.last_sign_in_at).toLocaleDateString('hu-HU')
                      : 'Még nem lépett be'}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel>Szerepkör hozzáadása</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {getAvailableRolesToGrant(user.roles).length > 0 ? (
                        getAvailableRolesToGrant(user.roles).map((role) => (
                          <DropdownMenuItem
                            key={role.role_name}
                            onClick={() => handleGrantRole(user.user_id, role.role_name)}
                            disabled={loadingAction === `${user.user_id}-${role.role_name}`}
                            className="flex items-center gap-2"
                          >
                            {loadingAction === `${user.user_id}-${role.role_name}` ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Plus className="h-4 w-4" />
                            )}
                            <span>{getRoleLabel(role.role_name)}</span>
                            {role.requires_super_admin && (
                              <ShieldAlert className="h-3 w-3 ml-auto text-red-500" />
                            )}
                          </DropdownMenuItem>
                        ))
                      ) : (
                        <DropdownMenuItem disabled>
                          <span className="text-muted-foreground">
                            Nincs elérhető szerepkör
                          </span>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Nincs találat a keresési feltételeknek megfelelően.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Confirm Dialog */}
      <Dialog open={confirmDialog?.open} onOpenChange={(open) => !open && setConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              Szerepkör eltávolítása
            </DialogTitle>
            <DialogDescription>
              Biztosan el szeretnéd távolítani a{' '}
              <Badge className={getRoleColor(confirmDialog?.role || '')}>
                {getRoleLabel(confirmDialog?.role || '')}
              </Badge>{' '}
              szerepkört a <strong>{confirmDialog?.userName}</strong> felhasználótól?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialog(null)}>
              Mégsem
            </Button>
            <Button
              variant="destructive"
              onClick={() => confirmDialog && handleRevokeRole(confirmDialog.userId, confirmDialog.role)}
              disabled={loadingAction !== null}
            >
              {loadingAction ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Eltávolítás
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
