import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Activity, Phone, Mail, Calendar, MessageSquare, CheckCircle2 
} from 'lucide-react';
import { useCRM } from '@/hooks/useCRM';
import { formatDateTimeHU, formatRelativeTime } from '@/utils/dateUtils';
import { Skeleton } from '@/components/ui/skeleton';

interface ActivitiesListProps {
  organizationId?: string;
  limit?: number;
}

const activityTypeIcons: Record<string, typeof Phone> = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
  note: MessageSquare,
  task: CheckCircle2,
};

const activityTypeLabels: Record<string, string> = {
  call: 'Hívás',
  email: 'Email',
  meeting: 'Találkozó',
  note: 'Jegyzet',
  task: 'Feladat',
};

export const ActivitiesList = ({ organizationId, limit = 10 }: ActivitiesListProps) => {
  const { activities, activitiesLoading } = useCRM(organizationId);

  const recentActivities = activities.slice(0, limit);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Tevékenységek
        </CardTitle>
        <CardDescription>
          Legutóbbi ügyfélkapcsolatok
        </CardDescription>
      </CardHeader>
      <CardContent>
        {activitiesLoading ? (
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
                <TableHead>Tárgy</TableHead>
                <TableHead>Kapcsolat</TableHead>
                <TableHead>Időpont</TableHead>
                <TableHead>Státusz</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Nincs tevékenység
                  </TableCell>
                </TableRow>
              ) : (
                recentActivities.map((activity) => {
                  const Icon = activityTypeIcons[activity.activity_type] || Activity;
                  return (
                    <TableRow key={activity.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <span>{activityTypeLabels[activity.activity_type] || activity.activity_type}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{activity.subject}</TableCell>
                      <TableCell>
                        {(activity as any).crm_contacts && (
                          <span className="text-sm">
                            {(activity as any).crm_contacts.first_name} {(activity as any).crm_contacts.last_name}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {activity.scheduled_at 
                          ? formatRelativeTime(activity.scheduled_at)
                          : activity.created_at 
                            ? formatRelativeTime(activity.created_at)
                            : '-'
                        }
                      </TableCell>
                      <TableCell>
                        <Badge variant={activity.is_completed ? 'secondary' : 'default'}>
                          {activity.is_completed ? 'Kész' : 'Folyamatban'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default ActivitiesList;
