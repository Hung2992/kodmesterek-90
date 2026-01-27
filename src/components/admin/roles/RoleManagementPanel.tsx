import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Search, Users, GitBranch, RefreshCw, Loader2 } from 'lucide-react';
import { useRoleManagement } from '@/hooks/useRoleManagement';
import { RoleUserList } from './RoleUserList';
import { RoleHierarchyVisualization } from './RoleHierarchyVisualization';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export function RoleManagementPanel() {
  const {
    users,
    availableRoles,
    loading,
    error,
    isAdmin,
    isSuperAdmin,
    grantRole,
    revokeRole,
    refetch,
  } = useRoleManagement();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('users');

  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.display_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.roles.some(role => role.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!isAdmin) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Hozzáférés megtagadva</AlertTitle>
        <AlertDescription>
          Nincs jogosultságod a szerepkörök kezeléséhez. Csak admin és super_admin felhasználók férhetnek hozzá ehhez a funkcióhoz.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Shield className="h-6 w-6" />
              Szerepkörök kezelése
            </CardTitle>
            <CardDescription>
              Felhasználói jogosultságok és szerepkörök kiosztása
              {isSuperAdmin && (
                <Badge className="ml-2 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                  Super Admin
                </Badge>
              )}
            </CardDescription>
          </div>
          <Button
            variant="outline"
            onClick={refetch}
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Frissítés
          </Button>
        </CardHeader>

        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Felhasználók ({users.length})
              </TabsTrigger>
              <TabsTrigger value="hierarchy" className="flex items-center gap-2">
                <GitBranch className="h-4 w-4" />
                Hierarchia
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-4">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Keresés név, email vagy szerepkör alapján..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Hiba</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <RoleUserList
                  users={filteredUsers}
                  availableRoles={availableRoles}
                  isSuperAdmin={isSuperAdmin}
                  onGrantRole={grantRole}
                  onRevokeRole={revokeRole}
                />
              )}
            </TabsContent>

            <TabsContent value="hierarchy">
              <RoleHierarchyVisualization
                availableRoles={availableRoles}
                isSuperAdmin={isSuperAdmin}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
