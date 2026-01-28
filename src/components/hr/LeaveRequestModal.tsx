import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useHR } from '@/hooks/useHR';
import { calculateBusinessDays } from '@/utils/dateUtils';

interface LeaveRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId?: string;
}

const leaveTypes = [
  { value: 'annual', label: 'Éves szabadság' },
  { value: 'sick', label: 'Betegszabadság' },
  { value: 'unpaid', label: 'Fizetés nélküli' },
  { value: 'maternity', label: 'Szülési szabadság' },
  { value: 'paternity', label: 'Apasági szabadság' },
  { value: 'other', label: 'Egyéb' },
];

export const LeaveRequestModal = ({ 
  open, 
  onOpenChange, 
  organizationId 
}: LeaveRequestModalProps) => {
  const [leaveType, setLeaveType] = useState('annual');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const { createLeaveRequest } = useHR(organizationId);

  const daysCount = startDate && endDate 
    ? calculateBusinessDays(new Date(startDate), new Date(endDate))
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    createLeaveRequest.mutate({
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      days_count: daysCount,
      reason,
      organization_id: organizationId,
      user_id: 'current-user-id', // Note: In real app, get from auth context
    }, {
      onSuccess: () => {
        onOpenChange(false);
        setLeaveType('annual');
        setStartDate('');
        setEndDate('');
        setReason('');
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Új szabadságkérelem</DialogTitle>
            <DialogDescription>
              Töltsd ki az alábbi adatokat a szabadságkérelem beküldéséhez.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="leave-type">Szabadság típusa</Label>
              <Select value={leaveType} onValueChange={setLeaveType}>
                <SelectTrigger>
                  <SelectValue placeholder="Válassz típust" />
                </SelectTrigger>
                <SelectContent>
                  {leaveTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="start-date">Kezdés</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="end-date">Befejezés</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  required
                />
              </div>
            </div>

            {daysCount > 0 && (
              <p className="text-sm text-muted-foreground">
                Összesen: <strong>{daysCount} munkanap</strong>
              </p>
            )}

            <div className="grid gap-2">
              <Label htmlFor="reason">Indoklás</Label>
              <Textarea
                id="reason"
                placeholder="Opcionális megjegyzés..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
            >
              Mégse
            </Button>
            <Button 
              type="submit"
              disabled={!startDate || !endDate || createLeaveRequest.isPending}
            >
              {createLeaveRequest.isPending ? 'Küldés...' : 'Beküldés'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LeaveRequestModal;
