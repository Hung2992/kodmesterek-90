import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { 
  Eye, 
  Shield, 
  Users, 
  Megaphone, 
  Calculator, 
  Scale, 
  Lightbulb,
  Handshake,
  TrendingUp,
  Contact,
  UserCog,
  Crown,
  X
} from 'lucide-react';

// Import all workspaces
import { AdminWorkspace } from '../AdminWorkspace';
import { ModeratorWorkspace } from '../ModeratorWorkspace';
import { MarketingWorkspace } from '../MarketingWorkspace';
import { AccountantWorkspace } from '../AccountantWorkspace';
import { LegalWorkspace } from '../LegalWorkspace';
import { AdvisorWorkspace } from '../AdvisorWorkspace';
import { PartnerWorkspace } from '../PartnerWorkspace';
import { InvestorWorkspace } from '../InvestorWorkspace';
import { ContactManagerWorkspace } from '../ContactManagerWorkspace';
import { HRManagerWorkspace } from '../HRManagerWorkspace';

interface RolePreview {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  component: React.ComponentType;
}

const roleWorkspaces: RolePreview[] = [
  {
    id: 'admin',
    name: 'Admin',
    description: 'Rendszergazda jogosultságok, felhasználó kezelés',
    icon: Shield,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 hover:bg-blue-100',
    component: AdminWorkspace,
  },
  {
    id: 'moderator',
    name: 'Moderátor',
    description: 'Tartalom moderálás, felhasználói tevékenység',
    icon: Users,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 hover:bg-purple-100',
    component: ModeratorWorkspace,
  },
  {
    id: 'marketing',
    name: 'Marketing',
    description: 'Kampányok, analytics, közösségi média',
    icon: Megaphone,
    color: 'text-pink-600',
    bgColor: 'bg-pink-50 hover:bg-pink-100',
    component: MarketingWorkspace,
  },
  {
    id: 'accountant',
    name: 'Könyvelő',
    description: 'Pénzügyi adatok, számlák, riportok',
    icon: Calculator,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50 hover:bg-emerald-100',
    component: AccountantWorkspace,
  },
  {
    id: 'legal',
    name: 'Jogi',
    description: 'Szerződések, jogi dokumentumok, compliance',
    icon: Scale,
    color: 'text-slate-600',
    bgColor: 'bg-slate-50 hover:bg-slate-100',
    component: LegalWorkspace,
  },
  {
    id: 'advisor',
    name: 'Tanácsadó',
    description: 'Stratégiai tanácsadás, üzleti elemzés',
    icon: Lightbulb,
    color: 'text-amber-600',
    bgColor: 'bg-amber-50 hover:bg-amber-100',
    component: AdvisorWorkspace,
  },
  {
    id: 'partner',
    name: 'Partner',
    description: 'Partnerkapcsolatok, együttműködések',
    icon: Handshake,
    color: 'text-cyan-600',
    bgColor: 'bg-cyan-50 hover:bg-cyan-100',
    component: PartnerWorkspace,
  },
  {
    id: 'investor',
    name: 'Befektető',
    description: 'Befektetési adatok, portfólió, hozamok',
    icon: TrendingUp,
    color: 'text-green-600',
    bgColor: 'bg-green-50 hover:bg-green-100',
    component: InvestorWorkspace,
  },
  {
    id: 'contact_manager',
    name: 'Kapcsolattartó',
    description: 'CRM, ügyféladatok, kommunikáció',
    icon: Contact,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50 hover:bg-indigo-100',
    component: ContactManagerWorkspace,
  },
  {
    id: 'hr_manager',
    name: 'HR Manager',
    description: 'Humán erőforrás, toborzás, alkalmazottak',
    icon: UserCog,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 hover:bg-orange-100',
    component: HRManagerWorkspace,
  },
];

export const RolePreviewPanel: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<RolePreview | null>(null);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Szerepkör Előnézet
          </CardTitle>
          <CardDescription>
            Tekintsd meg, mit látnak a különböző szerepkörök felhasználói
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {roleWorkspaces.map((role) => {
              const Icon = role.icon;
              return (
                <Card
                  key={role.id}
                  className={`cursor-pointer transition-all duration-200 border-2 hover:border-primary/50 hover:shadow-md ${role.bgColor}`}
                  onClick={() => setSelectedRole(role)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg bg-background/80 ${role.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-sm truncate">{role.name}</h3>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            Preview
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {role.description}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full mt-3 text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRole(role);
                      }}
                    >
                      <Eye className="h-3.5 w-3.5 mr-1.5" />
                      Megtekintés
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Full-screen Preview Dialog */}
      <Dialog open={!!selectedRole} onOpenChange={() => setSelectedRole(null)}>
        <DialogContent className="max-w-[95vw] w-full h-[90vh] p-0 overflow-hidden">
          <DialogHeader className="px-6 py-4 border-b bg-muted/30 flex-row items-center justify-between">
            <div className="flex items-center gap-3">
              {selectedRole && (
                <>
                  <div className={`p-2 rounded-lg ${selectedRole.bgColor} ${selectedRole.color}`}>
                    <selectedRole.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <DialogTitle className="flex items-center gap-2">
                      {selectedRole.name} Workspace
                      <Badge variant="secondary" className="ml-2">
                        <Crown className="h-3 w-3 mr-1" />
                        Super Admin Preview
                      </Badge>
                    </DialogTitle>
                    <DialogDescription>
                      Ezt látja egy {selectedRole.name.toLowerCase()} szerepkörű felhasználó
                    </DialogDescription>
                  </div>
                </>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedRole(null)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogHeader>
          <ScrollArea className="flex-1 h-[calc(90vh-80px)]">
            <div className="p-6">
              {selectedRole && <selectedRole.component />}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};
