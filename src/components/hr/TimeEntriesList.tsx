import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { 
  Clock, Play, Square, Calendar, Search, Filter 
} from 'lucide-react';
import { useHR } from '@/hooks/useHR';
import { formatDateTimeHU, formatRelativeTime } from '@/utils/dateUtils';
import { Skeleton } from '@/components/ui/skeleton';

interface TimeEntriesListProps {
  organizationId?: string;
}

export const TimeEntriesList = ({ organizationId }: TimeEntriesListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { 
    timeEntries, 
    timeEntriesLoading,
    clockIn, 
    clockOut 
  } = useHR(organizationId);

  // Check if user is currently clocked in (entry with start_time but no end_time)
  const activeEntry = timeEntries.find(e => e.start_time && !e.end_time);

  const handleClockIn = () => {
    // Note: In real app, get userId from auth context
    clockIn.mutate('current-user-id');
  };

  const handleClockOut = (entryId: string) => {
    clockOut.mutate(entryId);
  };

  const filteredEntries = timeEntries.filter(entry => {
    if (!searchTerm) return true;
    return entry.notes?.toLowerCase().includes(searchTerm.toLowerCase());
  });


  if (false) { // Error state would come from query if needed
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive">Hiba történt az adatok betöltésekor</p>
        </CardContent>
      </Card>
    );
  }

  const isLoading = timeEntriesLoading;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Munkaidő Nyilvántartás
            </CardTitle>
            <CardDescription>
              Napi be- és kilépések követése
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {activeEntry ? (
              <Button 
                variant="destructive" 
                onClick={() => handleClockOut(activeEntry.id)}
                disabled={clockOut.isPending}
              >
                <Square className="mr-2 h-4 w-4" />
                Kilépés
              </Button>
            ) : (
              <Button 
                onClick={handleClockIn}
                disabled={clockIn.isPending}
              >
                <Play className="mr-2 h-4 w-4" />
                Belépés
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Keresés..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>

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
                <TableHead>Dátum</TableHead>
                <TableHead>Belépés</TableHead>
                <TableHead>Kilépés</TableHead>
                <TableHead>Időtartam</TableHead>
                <TableHead>Megjegyzés</TableHead>
                <TableHead>Státusz</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    Nincs találat
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {entry.date ? formatDateTimeHU(entry.date).split(' ')[0] : '-'}
                      </div>
                    </TableCell>
                    <TableCell>
                      {entry.start_time || '-'}
                    </TableCell>
                    <TableCell>
                      {entry.end_time || '-'}
                    </TableCell>
                    <TableCell>
                      {entry.total_hours ? `${Number(entry.total_hours).toFixed(1)} óra` : '-'}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {entry.notes || '-'}
                    </TableCell>
                    <TableCell>
                      {entry.end_time ? (
                        <Badge variant="secondary">Lezárva</Badge>
                      ) : (
                        <Badge variant="default" className="animate-pulse">Aktív</Badge>
                      )}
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

export default TimeEntriesList;
