import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Mail, Plus, Play, Pause, Copy, Eye, Users, BarChart3 
} from 'lucide-react';
import { useMarketing } from '@/hooks/useMarketing';
import { formatDateTimeHU } from '@/utils/dateUtils';
import { Skeleton } from '@/components/ui/skeleton';

interface CampaignsListProps {
  organizationId?: string;
  onEdit?: (campaignId: string) => void;
  onCreate?: () => void;
}

const statusLabels: Record<string, string> = {
  draft: 'Piszkozat',
  scheduled: 'Ütemezve',
  sending: 'Küldés alatt',
  sent: 'Elküldve',
  paused: 'Szüneteltetve',
  cancelled: 'Törölve',
};

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  draft: 'outline',
  scheduled: 'secondary',
  sending: 'default',
  sent: 'secondary',
  paused: 'outline',
  cancelled: 'destructive',
};

export const CampaignsList = ({ organizationId, onEdit, onCreate }: CampaignsListProps) => {
  const { campaigns, campaignsLoading, sendCampaign, duplicateCampaign } = useMarketing(organizationId);

  const handleSend = (campaignId: string) => {
    if (window.confirm('Biztosan elindítod a kampány küldését?')) {
      sendCampaign.mutate(campaignId);
    }
  };

  const handleDuplicate = (campaignId: string) => {
    const campaign = campaigns.find(c => c.id === campaignId);
    if (campaign) {
      duplicateCampaign.mutate(campaign);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Kampányok
            </CardTitle>
            <CardDescription>
              Hírlevelek és marketing kampányok kezelése
            </CardDescription>
          </div>
          <Button onClick={onCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Új kampány
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {campaignsLoading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kampány</TableHead>
                <TableHead>Státusz</TableHead>
                <TableHead>Címzettek</TableHead>
                <TableHead>Megnyitás</TableHead>
                <TableHead>Kattintás</TableHead>
                <TableHead>Létrehozva</TableHead>
                <TableHead className="w-[120px]">Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    Nincs kampány
                  </TableCell>
                </TableRow>
              ) : (
                campaigns.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{campaign.name}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {campaign.subject}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariants[campaign.status || 'draft']}>
                        {statusLabels[campaign.status || 'draft']}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        {campaign.total_recipients || 0}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                        {campaign.open_rate ? `${campaign.open_rate.toFixed(1)}%` : '-'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        {campaign.click_rate ? `${campaign.click_rate.toFixed(1)}%` : '-'}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {campaign.created_at ? formatDateTimeHU(campaign.created_at) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {campaign.status === 'draft' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleSend(campaign.id)}
                            disabled={sendCampaign.isPending}
                            title="Küldés"
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDuplicate(campaign.id)}
                          disabled={duplicateCampaign.isPending}
                          title="Másolás"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default CampaignsList;
