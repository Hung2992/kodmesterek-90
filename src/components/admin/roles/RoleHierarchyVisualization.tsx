import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, ShieldCheck, ShieldAlert, Users, Briefcase, UserCheck, Crown } from 'lucide-react';
import { AvailableRole, getRoleLabel, getRoleColor, ROLE_HIERARCHY } from '@/hooks/useRoleManagement';

interface RoleHierarchyVisualizationProps {
  availableRoles: AvailableRole[];
  isSuperAdmin: boolean;
}

const levelIcons: Record<string, React.ReactNode> = {
  'Legmagasabb jogosultság': <Crown className="h-5 w-5 text-red-500" />,
  'Adminisztráció': <ShieldCheck className="h-5 w-5 text-purple-500" />,
  'Speciális szerepkörök': <Briefcase className="h-5 w-5 text-blue-500" />,
  'Külső partnerek': <UserCheck className="h-5 w-5 text-indigo-500" />,
  'Alap felhasználó': <Users className="h-5 w-5 text-gray-500" />,
};

const levelColors: Record<string, string> = {
  red: 'border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-950/20',
  purple: 'border-purple-200 bg-purple-50/50 dark:border-purple-900/50 dark:bg-purple-950/20',
  blue: 'border-blue-200 bg-blue-50/50 dark:border-blue-900/50 dark:bg-blue-950/20',
  indigo: 'border-indigo-200 bg-indigo-50/50 dark:border-indigo-900/50 dark:bg-indigo-950/20',
  gray: 'border-gray-200 bg-gray-50/50 dark:border-gray-900/50 dark:bg-gray-950/20',
};

export function RoleHierarchyVisualization({
  availableRoles,
  isSuperAdmin,
}: RoleHierarchyVisualizationProps) {
  const getRoleDescription = (roleName: string): string => {
    const role = availableRoles.find(r => r.role_name === roleName);
    return role?.description || '';
  };

  const isRoleRestricted = (roleName: string): boolean => {
    const role = availableRoles.find(r => r.role_name === roleName);
    return role?.requires_super_admin || false;
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex items-start gap-4 p-4 rounded-lg border bg-muted/30">
        <Shield className="h-10 w-10 text-primary flex-shrink-0" />
        <div>
          <h3 className="font-semibold text-lg">Szerepkör hierarchia</h3>
          <p className="text-muted-foreground text-sm mt-1">
            A szerepkörök hierarchikus rendszerben vannak szervezve. A magasabb szintű jogosultságok
            több hozzáférést biztosítanak a rendszer funkcióihoz. A{' '}
            <Badge className={getRoleColor('super_admin')}>Super Admin</Badge> és{' '}
            <Badge className={getRoleColor('admin')}>Admin</Badge> szerepkörök kezelése
            csak <Badge className={getRoleColor('super_admin')}>Super Admin</Badge> jogosultsággal lehetséges.
          </p>
        </div>
      </div>

      {/* Hierarchy Levels */}
      <div className="relative">
        {/* Connecting Line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-red-300 via-purple-300 to-gray-300 dark:from-red-700 dark:via-purple-700 dark:to-gray-700" />

        <div className="space-y-4">
          {ROLE_HIERARCHY.levels.map((level, index) => (
            <div key={level.name} className="relative pl-14">
              {/* Level Indicator */}
              <div className="absolute left-0 top-3 z-10 w-12 h-12 rounded-full bg-background border-2 flex items-center justify-center shadow-sm">
                {levelIcons[level.name]}
              </div>

              <Card className={`${levelColors[level.color]} border`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    {level.name}
                    <Badge variant="outline" className="text-xs">
                      Szint {ROLE_HIERARCHY.levels.length - index}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {level.roles.map((roleName) => (
                      <div
                        key={roleName}
                        className="flex items-center gap-2 p-2 rounded-lg bg-background border"
                      >
                        <Badge className={getRoleColor(roleName)}>
                          {getRoleLabel(roleName)}
                        </Badge>
                        {isRoleRestricted(roleName) && (
                          <ShieldAlert className="h-4 w-4 text-destructive" aria-label="Csak Super Admin kezelheti" />
                        )}
                        <span className="text-xs text-muted-foreground max-w-[200px]">
                          {getRoleDescription(roleName)}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {/* Permission Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Jogosultsági szabályok</CardTitle>
          <CardDescription>
            Ki adhat/vehet el szerepköröket
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50">
              <ShieldAlert className="h-5 w-5 text-red-500" />
              <div>
                <p className="font-medium text-sm">Super Admin és Admin szerepkörök</p>
                <p className="text-xs text-muted-foreground">
                  Csak <Badge className={getRoleColor('super_admin')}>Super Admin</Badge> jogosultságú felhasználók kezelhetik
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/50">
              <ShieldCheck className="h-5 w-5 text-purple-500" />
              <div>
                <p className="font-medium text-sm">Egyéb szerepkörök</p>
                <p className="text-xs text-muted-foreground">
                  <Badge className={getRoleColor('admin')}>Admin</Badge> és{' '}
                  <Badge className={getRoleColor('super_admin')}>Super Admin</Badge> jogosultságú felhasználók kezelhetik
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50">
              <Shield className="h-5 w-5 text-amber-500" />
              <div>
                <p className="font-medium text-sm">Önvédelmi szabály</p>
                <p className="text-xs text-muted-foreground">
                  Egy <Badge className={getRoleColor('super_admin')}>Super Admin</Badge> nem vonhatja vissza saját Super Admin jogosultságát
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current User Status */}
      <div className="text-center p-4 rounded-lg border bg-muted/30">
        <p className="text-sm text-muted-foreground">
          {isSuperAdmin ? (
            <>
              <ShieldAlert className="h-4 w-4 inline-block mr-1 text-red-500" />
              <strong>Super Admin</strong> jogosultsággal rendelkezel - minden szerepkört kezelhetsz
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4 inline-block mr-1 text-purple-500" />
              <strong>Admin</strong> jogosultsággal rendelkezel - a legtöbb szerepkört kezelheted (kivéve Super Admin és Admin)
            </>
          )}
        </p>
      </div>
    </div>
  );
}
