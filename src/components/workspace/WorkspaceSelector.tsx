import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { usePermissions } from '@/hooks/usePermissions';
import { 
  SuperAdminWorkspace,
  AdminWorkspace,
  ModeratorWorkspace,
  MarketingWorkspace,
  AccountantWorkspace,
  LegalWorkspace,
  AdvisorWorkspace,
  PartnerWorkspace,
  InvestorWorkspace,
  ContactManagerWorkspace,
  HRManagerWorkspace,
} from './roles';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Lock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

type AppRole = 
  | 'super_admin' 
  | 'admin' 
  | 'moderator' 
  | 'marketing' 
  | 'accountant' 
  | 'legal' 
  | 'advisor' 
  | 'partner' 
  | 'investor' 
  | 'contact_manager'
  | 'hr_manager';

const roleWorkspaceMap: Record<AppRole, React.FC> = {
  super_admin: SuperAdminWorkspace,
  admin: AdminWorkspace,
  moderator: ModeratorWorkspace,
  hr_manager: HRManagerWorkspace,
  marketing: MarketingWorkspace,
  accountant: AccountantWorkspace,
  legal: LegalWorkspace,
  advisor: AdvisorWorkspace,
  partner: PartnerWorkspace,
  investor: InvestorWorkspace,
  contact_manager: ContactManagerWorkspace,
};

// Priority order - highest priority role's workspace is shown
const rolePriority: AppRole[] = [
  'super_admin',
  'admin',
  'hr_manager',
  'moderator',
  'accountant',
  'legal',
  'advisor',
  'marketing',
  'partner',
  'investor',
  'contact_manager',
];

interface WorkspaceSelectorProps {
  /**
   * If provided, force a specific workspace instead of auto-detecting by role
   */
  forceRole?: AppRole;
}

/**
 * WorkspaceSelector - Automatically selects the appropriate workspace based on user roles
 * 
 * Uses role priority to determine which workspace to show when user has multiple roles.
 * Super Admin > Admin > Moderator > ... > Contact Manager
 */
export const WorkspaceSelector: React.FC<WorkspaceSelectorProps> = ({ forceRole }) => {
  const { user, userRoles, loading: authLoading } = useAuth();
  const { loading: permLoading } = usePermissions();
  const navigate = useNavigate();

  // Loading state
  if (authLoading || permLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-14 w-14 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <Lock className="h-4 w-4" />
          <AlertTitle>Bejelentkezés szükséges</AlertTitle>
          <AlertDescription>
            A munkafelület eléréséhez bejelentkezés szükséges.
          </AlertDescription>
        </Alert>
        <Button className="mt-4" onClick={() => navigate('/auth')}>
          Bejelentkezés
        </Button>
      </div>
    );
  }

  // Determine which workspace to show
  let selectedRole: AppRole | null = null;

  if (forceRole && roleWorkspaceMap[forceRole]) {
    selectedRole = forceRole;
  } else {
    // Find highest priority role the user has
    for (const role of rolePriority) {
      if (userRoles.includes(role)) {
        selectedRole = role;
        break;
      }
    }
  }

  // No workspace role assigned
  if (!selectedRole) {
    return (
      <div className="p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Nincs hozzárendelt munkaterület</AlertTitle>
          <AlertDescription>
            A fiókodhoz még nincs munkaterületi szerepkör hozzárendelve. 
            Kérj hozzáférést az adminisztrátortól.
          </AlertDescription>
        </Alert>
        <Card className="mt-4">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">
              Jelenlegi szerepköreid: {userRoles.length > 0 ? userRoles.join(', ') : 'Nincs'}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render the appropriate workspace
  const WorkspaceComponent = roleWorkspaceMap[selectedRole];
  return <WorkspaceComponent />;
};
