import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Target, Plus, ArrowRight, DollarSign 
} from 'lucide-react';
import { useCRM } from '@/hooks/useCRM';
import { formatCurrency } from '@/utils/export/formatters';
import { Skeleton } from '@/components/ui/skeleton';

interface DealsKanbanProps {
  organizationId?: string;
  onDealClick?: (dealId: string) => void;
  onCreate?: () => void;
}

const stageLabels: Record<string, string> = {
  lead: 'Lead',
  qualified: 'Minősített',
  proposal: 'Ajánlat',
  negotiation: 'Tárgyalás',
  won: 'Megnyert',
  lost: 'Elvesztett',
};

const stageColors: Record<string, string> = {
  lead: 'border-l-slate-500',
  qualified: 'border-l-blue-500',
  proposal: 'border-l-purple-500',
  negotiation: 'border-l-orange-500',
  won: 'border-l-green-500',
  lost: 'border-l-red-500',
};

export const DealsKanban = ({ organizationId, onDealClick, onCreate }: DealsKanbanProps) => {
  const { deals, dealsLoading, updateDeal } = useCRM(organizationId);

  const stages = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

  const dealsByStage = stages.reduce((acc, stage) => {
    acc[stage] = deals.filter(d => d.stage === stage);
    return acc;
  }, {} as Record<string, typeof deals>);

  const getStageTotal = (stage: string) => {
    return dealsByStage[stage].reduce((sum, d) => sum + (d.value || 0), 0);
  };

  const handleMoveToNextStage = (dealId: string, currentStage: string) => {
    const currentIndex = stages.indexOf(currentStage);
    if (currentIndex < stages.length - 2) { // Don't auto-move to won/lost
      const nextStage = stages[currentIndex + 1];
      updateDeal.mutate({ id: dealId, stage: nextStage });
    }
  };

  if (dealsLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {stages.map((stage) => (
          <Card key={stage}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-20" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Target className="h-5 w-5" />
            Deal Pipeline
          </h2>
          <p className="text-sm text-muted-foreground">
            Értékesítési lehetőségek követése
          </p>
        </div>
        <Button onClick={onCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Új deal
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {stages.map((stage) => (
          <div key={stage} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-sm">{stageLabels[stage]}</h3>
              <Badge variant="outline" className="text-xs">
                {dealsByStage[stage].length}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <DollarSign className="h-3 w-3" />
              {formatCurrency(getStageTotal(stage), 'HUF')}
            </p>
            <div className="space-y-2 min-h-[200px]">
              {dealsByStage[stage].map((deal) => (
                <Card 
                  key={deal.id}
                  className={`cursor-pointer hover:shadow-md transition-shadow border-l-4 ${stageColors[stage]}`}
                  onClick={() => onDealClick?.(deal.id)}
                >
                  <CardContent className="p-3">
                    <p className="font-medium text-sm truncate">{deal.title}</p>
                    {(deal as any).crm_contacts && (
                      <p className="text-xs text-muted-foreground truncate">
                        {(deal as any).crm_contacts.first_name} {(deal as any).crm_contacts.last_name}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-semibold">
                        {formatCurrency(deal.value || 0, deal.currency || 'HUF')}
                      </span>
                      {stage !== 'won' && stage !== 'lost' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMoveToNextStage(deal.id, stage);
                          }}
                        >
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    {deal.probability !== null && (
                      <div className="mt-2">
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all"
                            style={{ width: `${deal.probability}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {deal.probability}% valószínűség
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DealsKanban;
