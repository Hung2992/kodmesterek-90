
import React, { useState } from 'react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Transaction } from '@/types/transaction';

interface NewTransactionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onTransactionCreate: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
}

export function NewTransactionDialog({ 
  isOpen, 
  onOpenChange,
  onTransactionCreate
}: NewTransactionDialogProps) {
  const [formData, setFormData] = useState({
    type: 'income',
    amount: '',
    currency: 'HUF',
    method: 'bank_transfer',
    description: '',
    status: 'completed',
    timestamp: new Date().toISOString().split('T')[0]
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Adatok formázása és küldése
    const transactionData: Omit<Transaction, 'id'> = {
      ...formData,
      amount: Number(formData.amount),
      type: formData.type as any,
      method: formData.method as any,
      status: formData.status as any,
      currency: formData.currency as any,
    };
    
    await onTransactionCreate(transactionData);
    onOpenChange(false);
    
    // Form reset
    setFormData({
      type: 'income',
      amount: '',
      currency: 'HUF',
      method: 'bank_transfer',
      description: '',
      status: 'completed',
      timestamp: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Új tranzakció létrehozása</DialogTitle>
          <DialogDescription>
            Adja meg az új pénzügyi tranzakció adatait
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Típus</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value) => handleChange('type', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Típus" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Bevétel</SelectItem>
                  <SelectItem value="expense">Kiadás</SelectItem>
                  <SelectItem value="withdrawal">Kivét</SelectItem>
                  <SelectItem value="deposit">Befizetés</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Összeg</Label>
              <Input
                id="amount"
                type="number"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Leírás</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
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
                  <SelectValue placeholder="Fizetési mód" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Átutalás</SelectItem>
                  <SelectItem value="cash">Készpénz</SelectItem>
                  <SelectItem value="stripe">Bankkártya</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="other">Egyéb</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Dátum</Label>
              <Input
                id="date"
                type="date"
                value={formData.timestamp}
                onChange={(e) => handleChange('timestamp', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">Státusz</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value) => handleChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Státusz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="completed">Teljesítve</SelectItem>
                  <SelectItem value="pending">Folyamatban</SelectItem>
                  <SelectItem value="failed">Sikertelen</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Pénznem</Label>
              <Select 
                value={formData.currency} 
                onValueChange={(value) => handleChange('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pénznem" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HUF">HUF</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline">Mégsem</Button>
            </DialogClose>
            <Button type="submit">Létrehozás</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
