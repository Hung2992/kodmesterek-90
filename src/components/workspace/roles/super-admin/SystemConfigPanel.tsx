import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Settings, 
  Shield, 
  Mail, 
  Clock, 
  AlertTriangle,
  Save,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface SystemConfig {
  captcha_enabled: boolean;
  maintenance_mode: boolean;
  email_verification_required: boolean;
  rate_limit_signups: number;
  rate_limit_logins: number;
  session_timeout_hours: number;
  allowed_domains: string;
  max_failed_logins: number;
}

export const SystemConfigPanel: React.FC = () => {
  const [config, setConfig] = useState<SystemConfig>({
    captcha_enabled: true,
    maintenance_mode: false,
    email_verification_required: true,
    rate_limit_signups: 3,
    rate_limit_logins: 10,
    session_timeout_hours: 24,
    allowed_domains: '',
    max_failed_logins: 5
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('auth_config')
        .select('key, value');

      if (error) throw error;

      if (data) {
        const configMap: Record<string, string> = {};
        data.forEach((row: any) => {
          configMap[row.key] = row.value;
        });

        setConfig(prev => ({
          ...prev,
          captcha_enabled: configMap.captcha_enabled === 'true',
          maintenance_mode: configMap.maintenance_mode === 'true',
          email_verification_required: configMap.email_verification_required !== 'false',
          rate_limit_signups: parseInt(configMap.rate_limit_signups || '3'),
          rate_limit_logins: parseInt(configMap.rate_limit_logins || '10'),
          session_timeout_hours: parseInt(configMap.session_timeout_hours || '24'),
          allowed_domains: configMap.allowed_domains || '',
          max_failed_logins: parseInt(configMap.max_failed_logins || '5')
        }));
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      const configs = [
        { key: 'captcha_enabled', value: String(config.captcha_enabled) },
        { key: 'maintenance_mode', value: String(config.maintenance_mode) },
        { key: 'email_verification_required', value: String(config.email_verification_required) },
        { key: 'rate_limit_signups', value: String(config.rate_limit_signups) },
        { key: 'rate_limit_logins', value: String(config.rate_limit_logins) },
        { key: 'session_timeout_hours', value: String(config.session_timeout_hours) },
        { key: 'allowed_domains', value: config.allowed_domains },
        { key: 'max_failed_logins', value: String(config.max_failed_logins) }
      ];

      for (const cfg of configs) {
        const { error } = await supabase
          .from('auth_config')
          .upsert({ 
            key: cfg.key, 
            value: cfg.value,
            updated_at: new Date().toISOString()
          }, { 
            onConflict: 'key' 
          });

        if (error) throw error;
      }

      toast.success('Beállítások mentve');
    } catch (error: any) {
      toast.error(error.message || 'Hiba a mentéskor');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Beállítások betöltése...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Maintenance Mode Warning */}
      {config.maintenance_mode && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardContent className="flex items-center gap-3 py-4">
            <AlertTriangle className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-200">
                Karbantartás mód aktív
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                A felhasználók nem tudnak bejelentkezni amíg ez be van kapcsolva.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Rendszer konfiguráció
          </CardTitle>
          <CardDescription>
            Globális beállítások és biztonsági konfigurációk
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Security Settings */}
          <div className="space-y-4">
            <h3 className="font-medium flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Biztonsági beállítások
            </h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="space-y-1">
                  <Label>CAPTCHA védelem</Label>
                  <p className="text-sm text-muted-foreground">
                    Turnstile CAPTCHA regisztrációnál
                  </p>
                </div>
                <Switch
                  checked={config.captcha_enabled}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, captcha_enabled: checked }))}
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="space-y-1">
                  <Label>Karbantartás mód</Label>
                  <p className="text-sm text-muted-foreground">
                    Felhasználói belépés letiltása
                  </p>
                </div>
                <Switch
                  checked={config.maintenance_mode}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, maintenance_mode: checked }))}
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border">
                <div className="space-y-1">
                  <Label>Email megerősítés</Label>
                  <p className="text-sm text-muted-foreground">
                    Kötelező email verifikáció
                  </p>
                </div>
                <Switch
                  checked={config.email_verification_required}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, email_verification_required: checked }))}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Rate Limiting */}
          <div className="space-y-4">
            <h3 className="font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Rate Limiting
            </h3>
            
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Regisztrációk / óra / IP</Label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={config.rate_limit_signups}
                  onChange={(e) => setConfig(prev => ({ 
                    ...prev, 
                    rate_limit_signups: parseInt(e.target.value) || 3 
                  }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Belépések / óra / IP</Label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={config.rate_limit_logins}
                  onChange={(e) => setConfig(prev => ({ 
                    ...prev, 
                    rate_limit_logins: parseInt(e.target.value) || 10 
                  }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Max hibás belépés</Label>
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={config.max_failed_logins}
                  onChange={(e) => setConfig(prev => ({ 
                    ...prev, 
                    max_failed_logins: parseInt(e.target.value) || 5 
                  }))}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Session Settings */}
          <div className="space-y-4">
            <h3 className="font-medium">Munkamenet beállítások</h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Munkamenet időtúllépés (óra)</Label>
                <Select 
                  value={String(config.session_timeout_hours)}
                  onValueChange={(v) => setConfig(prev => ({ ...prev, session_timeout_hours: parseInt(v) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 óra</SelectItem>
                    <SelectItem value="8">8 óra</SelectItem>
                    <SelectItem value="24">24 óra</SelectItem>
                    <SelectItem value="72">3 nap</SelectItem>
                    <SelectItem value="168">1 hét</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Engedélyezett domainek (vesszővel elválasztva)</Label>
                <Input
                  placeholder="example.com, app.example.com"
                  value={config.allowed_domains}
                  onChange={(e) => setConfig(prev => ({ ...prev, allowed_domains: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={fetchConfig}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Visszaállítás
            </Button>
            <Button onClick={saveConfig} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Mentés...' : 'Beállítások mentése'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
