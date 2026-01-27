import React, { useState } from 'react';
import { 
  WorkspaceLayout, 
  type WorkspaceTab 
} from '../shared';
import {
  WorkerSearch,
  WorkerCard,
  AIMatchingPanel,
  ContractList,
  PaymentDashboard,
} from '@/components/workforce';
import { useWorkforce } from '@/hooks/useWorkforce';
import { usePermissionEngine } from '@/lib/permissions';
import { useActivityTracker } from '@/lib/activity';
import { useFeatureFlag } from '@/lib/features';
import { 
  Users, 
  Briefcase, 
  Building2,
  Sparkles,
  FileText,
  CreditCard,
  UserPlus,
  Search,
  Target
} from 'lucide-react';
import { Worker } from '@/types/workforce';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

/**
 * HRManagerWorkspace - Munkaerő-kezelő workspace
 * 
 * Funkciók:
 * - Keresés & szűrés (Freelancer, Alkalmazott, Alvállalkozó)
 * - AI Matching (jelölt-projekt párosítás)
 * - Szerződéskezelés
 * - Fizetés & számlázás
 */
export const HRManagerWorkspace: React.FC = () => {
  const { can } = usePermissionEngine();
  const { trackClick, trackExport, trackView } = useActivityTracker('workspace', 'hr_manager');
  const { isEnabled: aiMatchingEnabled } = useFeatureFlag('ai_matching');

  const {
    filteredWorkers,
    workers,
    contracts,
    payments,
    filter,
    setFilter,
    workerStats,
    paymentSummary,
    approvePayment,
    markPaymentPaid,
  } = useWorkforce();

  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  // KPI-k
  const kpis = [
    {
      title: 'Összes munkaerő',
      value: workerStats.total.toString(),
      icon: Users,
      trend: { value: 8, label: 'e hónapban' },
      variant: 'info' as const,
    },
    {
      title: 'Freelancerek',
      value: workerStats.byType.freelancer.toString(),
      icon: Users,
      variant: 'default' as const,
    },
    {
      title: 'Alkalmazottak',
      value: workerStats.byType.employee.toString(),
      icon: Briefcase,
      variant: 'default' as const,
    },
    {
      title: 'Alvállalkozók',
      value: workerStats.byType.contractor.toString(),
      icon: Building2,
      variant: 'default' as const,
    },
    {
      title: 'Elérhetők',
      value: workerStats.byStatus.available.toString(),
      icon: Target,
      variant: 'success' as const,
    },
    {
      title: 'Átlag értékelés',
      value: `${workerStats.avgRating.toFixed(1)}★`,
      icon: Sparkles,
      variant: 'warning' as const,
    },
  ];

  // Gyors műveletek
  const quickActions = [
    { 
      id: 'add-worker', 
      label: 'Új munkaerő', 
      icon: UserPlus, 
      onClick: () => {
        trackClick('add_worker');
        toast.info('Új munkaerő hozzáadása...');
      }
    },
    { 
      id: 'search', 
      label: 'Keresés', 
      icon: Search, 
      onClick: () => {
        trackClick('search');
        toast.info('Keresés megnyitása...');
      }
    },
    { 
      id: 'ai-match', 
      label: 'AI Matching', 
      icon: Sparkles, 
      onClick: () => {
        trackClick('ai_matching');
        toast.info('AI Matching indítása...');
      },
      disabled: !aiMatchingEnabled,
    },
    { 
      id: 'new-contract', 
      label: 'Új szerződés', 
      icon: FileText, 
      onClick: () => {
        trackClick('new_contract');
        toast.info('Szerződés létrehozása...');
      }
    },
  ];

  // Tabok
  const tabs: WorkspaceTab[] = [
    {
      id: 'workers',
      label: 'Munkaerők',
      icon: Users,
      content: (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <WorkerSearch
              filter={filter}
              onFilterChange={setFilter}
              totalResults={filteredWorkers.length}
            />
          </div>
          <div className="lg:col-span-2 space-y-4">
            {filteredWorkers.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Nincs találat a szűrőknek megfelelően</p>
                </CardContent>
              </Card>
            ) : (
              filteredWorkers.map(worker => (
                <WorkerCard
                  key={worker.id}
                  worker={worker}
                  onViewProfile={(w) => {
                    trackView('worker_profile');
                    setSelectedWorker(w);
                    toast.info(`${w.firstName} ${w.lastName} profil megnyitása`);
                  }}
                  onContact={(w) => {
                    trackClick('contact_worker');
                    toast.info(`Kapcsolatfelvétel: ${w.email}`);
                  }}
                />
              ))
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'ai-matching',
      label: 'AI Matching',
      icon: Sparkles,
      content: (
        <AIMatchingPanel
          workers={workers}
          onSelectMatch={(w) => {
            trackView('match_profile');
            setSelectedWorker(w);
          }}
          onHireMatch={(w) => {
            trackClick('hire_match');
            toast.success(`${w.firstName} ${w.lastName} kiválasztva szerződésre!`);
          }}
        />
      ),
    },
    {
      id: 'contracts',
      label: 'Szerződések',
      icon: FileText,
      content: (
        <ContractList
          contracts={contracts}
          onEdit={(c) => {
            trackClick('edit_contract');
            toast.info('Szerződés szerkesztése...');
          }}
          onSend={(c) => {
            trackClick('send_contract');
            toast.success('Szerződés elküldve aláírásra!');
          }}
          onDownload={(c) => {
            trackExport('pdf', 'contract');
            toast.info('Szerződés letöltése...');
          }}
          onTerminate={(c) => {
            trackClick('terminate_contract');
            toast.warning('Szerződés megszüntetése...');
          }}
        />
      ),
    },
    {
      id: 'payments',
      label: 'Fizetések',
      icon: CreditCard,
      content: (
        <PaymentDashboard
          payments={payments}
          summary={paymentSummary}
          onApprove={(p) => {
            trackClick('approve_payment');
            approvePayment(p.id);
            toast.success('Fizetés jóváhagyva!');
          }}
          onMarkPaid={(p) => {
            trackClick('mark_paid');
            markPaymentPaid(p.id);
            toast.success('Fizetés kiegyenlítve!');
          }}
          onDownloadInvoice={(p) => {
            trackExport('pdf', 'invoice');
            toast.info('Számla letöltése...');
          }}
          onCreateInvoice={(p) => {
            trackClick('create_invoice');
            toast.info('Számla létrehozása...');
          }}
        />
      ),
    },
  ];

  const handleExport = async (format: string) => {
    trackExport(format, 'workforce_data');
    await new Promise(resolve => setTimeout(resolve, 1000));
    toast.success(`Export ${format.toUpperCase()} formátumban elkészült!`);
  };

  return (
    <WorkspaceLayout
      title="HR Manager"
      subtitle="Munkaerő-kezelés és toborzás"
      icon={Users}
      iconColor="text-indigo-600"
      badge="HR"
      kpis={kpis}
      quickActions={quickActions}
      tabs={tabs}
      defaultTab="workers"
      onExport={handleExport}
    />
  );
};
