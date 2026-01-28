import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Palmtree, Check, X, Clock, Plus 
} from 'lucide-react';
import { useHR } from '@/hooks/useHR';
import { formatDateHU } from '@/utils/dateUtils';
import { Skeleton } from '@/components/ui/skeleton';
import { LeaveRequestModal } from './LeaveRequestModal';

interface LeaveRequestsListProps {
  organizationId?: string;
  canApprove?: boolean;
}

const statusLabels: Record<string, string> = {
  pending: 'Függőben',
  approved: 'Jóváhagyva',
  rejected: 'Elutasítva',
  cancelled: 'Visszavonva',
};

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'default',
  approved: 'secondary',
  rejected: 'destructive',
  cancelled: 'outline',
};

const leaveTypeLabels: Record<string, string> = {
  annual: 'Éves szabadság',
  sick: 'Betegszabadság',
  unpaid: 'Fizetés nélküli',
  maternity: 'Szülési szabadság',
  paternity: 'Apasági szabadság',
  other: 'Egyéb',
};

export const LeaveRequestsList = ({ organizationId, canApprove = false }: LeaveRequestsListProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { 
    leaveRequests, 
    leaveRequestsLoading,
    approveLeaveRequest, 
    rejectLeaveRequest 
  } = useHR(organizationId);

  const handleApprove = (requestId: string) => {
    // Note: In real app, get reviewerId from auth context
    approveLeaveRequest.mutate({ 
      id: requestId, 
      reviewerId: 'current-user-id',
      notes: 'Jóváhagyva' 
    });
  };

  const handleReject = (requestId: string) => {
    rejectLeaveRequest.mutate({ 
      id: requestId, 
      reviewerId: 'current-user-id',
      notes: 'Elutasítva' 
    });
  };

  const isLoading = leaveRequestsLoading;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Palmtree className="h-5 w-5" />
                Szabadságkérelmek
              </CardTitle>
              <CardDescription>
                Szabadságok és távollétek kezelése
              </CardDescription>
            </div>
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Új kérelem
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Típus</TableHead>
                  <TableHead>Kezdés</TableHead>
                  <TableHead>Befejezés</TableHead>
                  <TableHead>Napok</TableHead>
                  <TableHead>Státusz</TableHead>
                  {canApprove && <TableHead>Műveletek</TableHead>}
                </TableRow>
              </TableHeader>
            <TableBody>
                {leaveRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={canApprove ? 6 : 5} className="text-center text-muted-foreground">
                      Nincs szabadságkérelem
                    </TableCell>
                  </TableRow>
                ) : (
                  leaveRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        {leaveTypeLabels[request.leave_type] || request.leave_type}
                      </TableCell>
                      <TableCell>{formatDateHU(request.start_date)}</TableCell>
                      <TableCell>{formatDateHU(request.end_date)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          {request.days_count} nap
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariants[request.status || 'pending']}>
                          {statusLabels[request.status || 'pending']}
                        </Badge>
                      </TableCell>
                      {canApprove && (
                        <TableCell>
                          {request.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleApprove(request.id)}
                                disabled={approveLeaveRequest.isPending}
                                className="text-green-600 hover:text-green-700"
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleReject(request.id)}
                                disabled={rejectLeaveRequest.isPending}
                                className="text-destructive hover:text-destructive"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <LeaveRequestModal 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen}
        organizationId={organizationId}
      />
    </>
  );
};

export default LeaveRequestsList;
