
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Transaction, TransactionType, TransactionMethod, TransactionStatus } from '@/types/transaction';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
}

export function TransactionForm({ isOpen, onClose, onSubmit }: TransactionFormProps) {
  const initialFormState = {
    type: 'income' as TransactionType,
    amount: 0,
    currency: 'HUF' as const,
    method: 'bank_transfer' as TransactionMethod,
    description: '',
    status: 'completed' as TransactionStatus,
    timestamp: new Date().toISOString().split('T')[0]
  };

  const [formData, setFormData] = useState<Omit<Transaction, 'id'>>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: keyof Omit<Transaction, 'id'>, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onSubmit(formData);
      setFormData(initialFormState); // Reset form
      onClose(); // Close dialog
    } catch (error) {
      console.error("Hiba a tranzakció létrehozásakor:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Új tranzakció létrehozása</DialogTitle>
          <DialogDescription>
            Adja meg az új pénzügyi tranzakció adatait.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Típus</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value) => handleChange('type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Válassz típust" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Bevétel</SelectItem>
                  <SelectItem value="expense">Kiadás</SelectItem>
                  <SelectItem value="deposit">Befizetés</SelectItem>
                  <SelectItem value="withdrawal">Kivét</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="status">Állapot</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value) => handleChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Válassz állapotot" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="completed">Teljesítve</SelectItem>
                  <SelectItem value="pending">Folyamatban</SelectItem>
                  <SelectItem value="failed">Sikertelen</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Összeg</Label>
              <Input
                id="amount"
                type="number"
                value={formData.amount}
                onChange={(e) => handleChange('amount', Number(e.target.value))}
                placeholder="Összeg"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="currency">Pénznem</Label>
              <Select 
                value={formData.currency} 
                onValueChange={(value) => handleChange('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Válassz pénznemet" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HUF">HUF</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Leírás</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Tranzakció leírása"
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="method">Fizetési mód</Label>
              <Select 
                value={formData.method} 
                onValueChange={(value) => handleChange('method', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Válassz fizetési módot" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Banki átutalás</SelectItem>
                  <SelectItem value="cash">Készpénz</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="stripe">Stripe</SelectItem>
                  <SelectItem value="other">Egyéb</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="date">Dátum</Label>
              <Input
                id="date"
                type="date"
                value={formData.timestamp as string}
                onChange={(e) => handleChange('timestamp', e.target.value)}
                required
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Mégsem
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Mentés...' : 'Mentés'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
