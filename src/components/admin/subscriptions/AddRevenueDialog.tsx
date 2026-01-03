import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AddRevenueDialogProps {
  onSuccess: () => void;
}

export function AddRevenueDialog({ onSuccess }: AddRevenueDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState("");
  const [tier, setTier] = useState("premium");
  const [currency, setCurrency] = useState("HUF");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast({
        title: "Hiba",
        description: "Kérlek adj meg egy érvényes összeget",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('payments')
        .insert({
          amount: parseFloat(amount),
          currency: currency.toLowerCase(),
          status: 'completed',
          tier: tier,
        });

      if (error) throw error;

      toast({
        title: "Sikeres",
        description: `${amount} ${currency} bevétel rögzítve`,
      });
      
      setAmount("");
      setOpen(false);
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Hiba",
        description: "Nem sikerült rögzíteni: " + error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Bevétel rögzítése
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Új bevétel rögzítése</DialogTitle>
          <DialogDescription>
            Manuális bevétel hozzáadása a rendszerhez
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Összeg</Label>
            <Input
              id="amount"
              type="number"
              placeholder="pl. 50000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0"
              step="1"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="currency">Valuta</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="HUF">HUF - Forint</SelectItem>
                <SelectItem value="EUR">EUR - Euró</SelectItem>
                <SelectItem value="USD">USD - Dollár</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="tier">Típus</Label>
            <Select value={tier} onValueChange={setTier}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="premium">Premium előfizetés</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="license">Licenc</SelectItem>
                <SelectItem value="consulting">Konzultáció</SelectItem>
                <SelectItem value="other">Egyéb</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Mégse
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Mentés..." : "Rögzítés"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
