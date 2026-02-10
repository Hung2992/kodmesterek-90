import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { usePermissions } from '@/hooks/usePermissions';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  Search,
  Eye,
  Shield,
  ShieldCheck,
  ShieldX,
  MapPin,
  Phone,
  Mail,
  Globe,
  CreditCard,
  FileText,
  User,
  Calendar,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  History
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { CompanyVerificationBadge } from '@/components/company/CompanyVerificationBadge';
import { COMPANY_TYPE_LABELS, type CompanyType } from '@/lib/schemas/company';
import { CompanyAuditTimeline } from './CompanyAuditTimeline';
import { format } from 'date-fns';
import { hu } from 'date-fns/locale';

interface CompanyProfile {
  id: string;
  legal_name: string;
  trade_name: string | null;
  company_type: string;
  tax_number: string | null;
  registration_number: string | null;
  eu_vat_number: string | null;
  headquarters_address: string | null;
  headquarters_city: string | null;
  headquarters_postal_code: string | null;
  headquarters_country: string;
  company_email: string | null;
  company_phone: string | null;
  website: string | null;
  representative_name: string | null;
  representative_title: string | null;
  representative_email: string | null;
  is_verified: boolean | null;
  verified_at: string | null;
  verification_method: string | null;
  onboarding_completed: boolean | null;
  onboarding_step: number | null;
  created_at: string | null;
  updated_at: string | null;
  user_id: string;
}

interface CompanyBankAccount {
  id: string;
  bank_name: string;
  account_holder_name: string;
  iban: string;
  swift_bic: string | null;
  currency: string | null;
  is_primary: boolean | null;
  is_verified: boolean | null;
}

interface CompanyDocument {
  id: string;
  document_type: string;
  file_name: string;
  status: string | null;
  created_at: string | null;
}

type FilterStatus = 'all' | 'verified' | 'pending' | 'unverified';

export function CompanyManagementPanel() {
  const queryClient = useQueryClient();
  const { isSuperAdmin } = usePermissions();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedCompany, setSelectedCompany] = useState<CompanyProfile | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedCompanies, setSelectedCompanies] = useState<Set<string>>(new Set());

  // Fetch all companies
  const { data: companies, isLoading } = useQuery({
    queryKey: ['super-admin-companies', filterStatus],
    queryFn: async () => {
      let query = supabase
        .from('company_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (filterStatus === 'verified') {
        query = query.eq('is_verified', true);
      } else if (filterStatus === 'pending') {
        query = query.eq('onboarding_completed', true).eq('is_verified', false);
      } else if (filterStatus === 'unverified') {
        query = query.eq('is_verified', false);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as CompanyProfile[];
    },
  });

  // Fetch bank accounts for selected company
  const { data: bankAccounts } = useQuery({
    queryKey: ['company-bank-accounts', selectedCompany?.id],
    queryFn: async () => {
      if (!selectedCompany) return [];
      const { data, error } = await supabase
        .from('company_bank_accounts')
        .select('*')
        .eq('company_id', selectedCompany.id);
      if (error) throw error;
      return data as CompanyBankAccount[];
    },
    enabled: !!selectedCompany,
  });

  // Fetch documents for selected company
  const { data: documents } = useQuery({
    queryKey: ['company-documents', selectedCompany?.id],
    queryFn: async () => {
      if (!selectedCompany) return [];
      const { data, error } = await supabase
        .from('company_documents')
        .select('*')
        .eq('company_id', selectedCompany.id);
      if (error) throw error;
      return data as CompanyDocument[];
    },
    enabled: !!selectedCompany,
  });

  // Log audit event helper
  const logAuditEvent = async (
    companyId: string,
    eventType: 'verification_granted' | 'verification_revoked' | 'profile_updated' | 'document_uploaded' | 'document_verified' | 'document_rejected' | 'bank_account_added' | 'bank_account_verified' | 'onboarding_started' | 'onboarding_completed',
    oldValues?: Record<string, unknown>,
    newValues?: Record<string, unknown>,
    metadata?: Record<string, unknown>
  ) => {
    try {
      await supabase.rpc('log_company_audit_event', {
        _company_id: companyId,
        _event_type: eventType,
        _old_values: oldValues ? JSON.parse(JSON.stringify(oldValues)) : null,
        _new_values: newValues ? JSON.parse(JSON.stringify(newValues)) : null,
        _metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null,
      });
    } catch (err) {
      console.error('Failed to log audit event:', err);
    }
  };

  // Verify company mutation
  const verifyCompany = useMutation({
    mutationFn: async (companyId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const company = companies?.find(c => c.id === companyId);
      
      const { error } = await supabase
        .from('company_profiles')
        .update({
          is_verified: true,
          verified_at: new Date().toISOString(),
          verified_by: user.id,
          verification_method: 'super_admin_review',
        })
        .eq('id', companyId);

      if (error) throw error;
      
      // Log audit event
      await logAuditEvent(
        companyId,
        'verification_granted',
        { is_verified: company?.is_verified },
        { is_verified: true }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-companies'] });
      queryClient.invalidateQueries({ queryKey: ['company-audit-events'] });
      toast({ title: 'Cég hitelesítve', description: 'A cég sikeresen hitelesítésre került.' });
      setShowDetailsDialog(false);
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A hitelesítés sikertelen.', variant: 'destructive' });
    },
  });

  // Revoke verification mutation
  const revokeVerification = useMutation({
    mutationFn: async (companyId: string) => {
      const company = companies?.find(c => c.id === companyId);
      
      const { error } = await supabase
        .from('company_profiles')
        .update({
          is_verified: false,
          verified_at: null,
          verified_by: null,
        })
        .eq('id', companyId);

      if (error) throw error;
      
      // Log audit event
      await logAuditEvent(
        companyId,
        'verification_revoked',
        { is_verified: company?.is_verified },
        { is_verified: false }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-companies'] });
      queryClient.invalidateQueries({ queryKey: ['company-audit-events'] });
      toast({ title: 'Hitelesítés visszavonva', description: 'A cég hitelesítése visszavonásra került.' });
      setShowDetailsDialog(false);
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A visszavonás sikertelen.', variant: 'destructive' });
    },
  });

  // Bulk verify mutation
  const bulkVerify = useMutation({
    mutationFn: async (companyIds: string[]) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const bulkId = crypto.randomUUID();

      for (const companyId of companyIds) {
        const company = companies?.find(c => c.id === companyId);
        if (company?.is_verified) continue;

        const { error } = await supabase
          .from('company_profiles')
          .update({
            is_verified: true,
            verified_at: new Date().toISOString(),
            verified_by: user.id,
            verification_method: 'super_admin_bulk_review',
          })
          .eq('id', companyId);

        if (error) throw error;
        
        await logAuditEvent(
          companyId,
          'verification_granted',
          { is_verified: false },
          { is_verified: true },
          { bulk_id: bulkId, bulk_count: companyIds.length, source: 'bulk_action' }
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-companies'] });
      queryClient.invalidateQueries({ queryKey: ['company-audit-events'] });
      toast({ 
        title: 'Tömeges hitelesítés sikeres', 
        description: `${selectedCompanies.size} cég hitelesítve.` 
      });
      setSelectedCompanies(new Set());
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A tömeges hitelesítés sikertelen.', variant: 'destructive' });
    },
  });

  // Bulk revoke mutation
  const bulkRevoke = useMutation({
    mutationFn: async (companyIds: string[]) => {
      const bulkId = crypto.randomUUID();

      for (const companyId of companyIds) {
        const company = companies?.find(c => c.id === companyId);
        if (!company?.is_verified) continue;

        const { error } = await supabase
          .from('company_profiles')
          .update({
            is_verified: false,
            verified_at: null,
            verified_by: null,
          })
          .eq('id', companyId);

        if (error) throw error;
        
        await logAuditEvent(
          companyId,
          'verification_revoked',
          { is_verified: true },
          { is_verified: false },
          { bulk_id: bulkId, bulk_count: companyIds.length, source: 'bulk_action' }
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-companies'] });
      queryClient.invalidateQueries({ queryKey: ['company-audit-events'] });
      toast({ 
        title: 'Tömeges visszavonás sikeres', 
        description: `${selectedCompanies.size} cég hitelesítése visszavonva.` 
      });
      setSelectedCompanies(new Set());
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A tömeges visszavonás sikertelen.', variant: 'destructive' });
    },
  });

  const filteredCompanies = useMemo(() => {
    return companies?.filter(c =>
      c.legal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.tax_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.trade_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.headquarters_city?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [companies, searchTerm]);

  const getStatusBadge = (company: CompanyProfile) => {
    if (company.is_verified) {
      return <Badge variant="default" className="bg-primary/10 text-primary border-primary/20">Hitelesített</Badge>;
    }
    if (company.onboarding_completed) {
      return <Badge variant="secondary" className="bg-accent text-accent-foreground">Jóváhagyásra vár</Badge>;
    }
    return <Badge variant="outline" className="text-muted-foreground">Onboarding folyamatban</Badge>;
  };

  const stats = useMemo(() => ({
    total: companies?.length || 0,
    verified: companies?.filter(c => c.is_verified).length || 0,
    pending: companies?.filter(c => c.onboarding_completed && !c.is_verified).length || 0,
    inProgress: companies?.filter(c => !c.onboarding_completed).length || 0,
  }), [companies]);

  const openDetails = (company: CompanyProfile) => {
    setSelectedCompany(company);
    setShowDetailsDialog(true);
  };

  const toggleCompanySelection = (companyId: string) => {
    const newSelection = new Set(selectedCompanies);
    if (newSelection.has(companyId)) {
      newSelection.delete(companyId);
    } else {
      newSelection.add(companyId);
    }
    setSelectedCompanies(newSelection);
  };

  const toggleSelectAll = () => {
    if (selectedCompanies.size === filteredCompanies?.length) {
      setSelectedCompanies(new Set());
    } else {
      setSelectedCompanies(new Set(filteredCompanies?.map(c => c.id) || []));
    }
  };

  const canPerformActions = isSuperAdmin;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Összes cég</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <ShieldCheck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.verified}</p>
                <p className="text-xs text-muted-foreground">Hitelesített</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent">
                <AlertTriangle className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-xs text-muted-foreground">Jóváhagyásra vár</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-secondary">
                <Loader2 className="h-5 w-5 text-secondary-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
                <p className="text-xs text-muted-foreground">Onboarding</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Cégkezelés
            {!canPerformActions && (
              <Badge variant="outline" className="ml-2 text-muted-foreground">
                Csak olvasás
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Keresés cégnév, adószám, város alapján..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as FilterStatus)}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Szűrés státusz alapján" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Összes cég</SelectItem>
                <SelectItem value="verified">Hitelesített</SelectItem>
                <SelectItem value="pending">Jóváhagyásra vár</SelectItem>
                <SelectItem value="unverified">Nem hitelesített</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Bulk Actions Bar */}
          {canPerformActions && selectedCompanies.size > 0 && (
            <div className="flex items-center gap-4 p-3 mb-4 bg-muted/50 rounded-lg border">
              <span className="text-sm font-medium">
                {selectedCompanies.size} cég kiválasztva
              </span>
              <div className="flex gap-2 ml-auto">
                <Button
                  size="sm"
                  onClick={() => bulkVerify.mutate(Array.from(selectedCompanies))}
                  disabled={bulkVerify.isPending}
                >
                  {bulkVerify.isPending ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                  )}
                  Összes hitelesítése
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => bulkRevoke.mutate(Array.from(selectedCompanies))}
                  disabled={bulkRevoke.isPending}
                >
                  {bulkRevoke.isPending ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-1" />
                  )}
                  Összes visszavonása
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedCompanies(new Set())}
                >
                  Kijelölés törlése
                </Button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : !filteredCompanies?.length ? (
            <div className="text-center py-8">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Nincs találat</p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Select All Header */}
              {canPerformActions && filteredCompanies.length > 0 && (
                <div className="flex items-center gap-3 px-4 py-2 border-b">
                  <Checkbox
                    checked={selectedCompanies.size === filteredCompanies.length && filteredCompanies.length > 0}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Összes kiválasztása"
                  />
                  <span className="text-sm text-muted-foreground">Összes kiválasztása</span>
                </div>
              )}

              {filteredCompanies.map((company) => (
                <Card 
                  key={company.id} 
                  className={`hover:border-primary/50 transition-colors ${
                    selectedCompanies.has(company.id) ? 'border-primary bg-primary/5' : ''
                  }`}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start gap-3">
                      {canPerformActions && (
                        <Checkbox
                          checked={selectedCompanies.has(company.id)}
                          onCheckedChange={() => toggleCompanySelection(company.id)}
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`${company.legal_name} kiválasztása`}
                        />
                      )}
                      <div 
                        className="flex-1 cursor-pointer"
                        onClick={() => openDetails(company)}
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">{company.legal_name}</span>
                          {company.trade_name && (
                            <span className="text-sm text-muted-foreground">({company.trade_name})</span>
                          )}
                          {getStatusBadge(company)}
                        </div>
                        <div className="text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 mt-1">
                          <span>{COMPANY_TYPE_LABELS[company.company_type as CompanyType] || company.company_type}</span>
                          {company.tax_number && (
                            <span className="font-mono">{company.tax_number}</span>
                          )}
                          {company.headquarters_city && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {company.headquarters_city}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Regisztrálva: {company.created_at ? format(new Date(company.created_at), 'yyyy. MM. dd.', { locale: hu }) : 'N/A'}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => { e.stopPropagation(); openDetails(company); }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Company Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              {selectedCompany?.legal_name}
            </DialogTitle>
            <DialogDescription>
              Részletes cégadatok, dokumentumok és audit napló
            </DialogDescription>
          </DialogHeader>

          {selectedCompany && (
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">Részletek</TabsTrigger>
                <TabsTrigger value="audit" className="flex items-center gap-2">
                  <History className="h-4 w-4" />
                  Audit napló
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details">
                <ScrollArea className="max-h-[55vh] pr-4">
                  <div className="space-y-6">
                    {/* Status and Actions */}
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <CompanyVerificationBadge 
                          status={selectedCompany.is_verified ? 'verified' : 'pending'} 
                        />
                        {selectedCompany.verified_at && (
                          <span className="text-xs text-muted-foreground">
                            Hitelesítve: {format(new Date(selectedCompany.verified_at), 'yyyy. MM. dd. HH:mm', { locale: hu })}
                          </span>
                        )}
                      </div>
                      {canPerformActions && (
                        <div className="flex gap-2">
                          {!selectedCompany.is_verified ? (
                            <Button
                              size="sm"
                              onClick={() => verifyCompany.mutate(selectedCompany.id)}
                              disabled={verifyCompany.isPending}
                            >
                              {verifyCompany.isPending ? (
                                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                              )}
                              Hitelesítés
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => revokeVerification.mutate(selectedCompany.id)}
                              disabled={revokeVerification.isPending}
                            >
                              {revokeVerification.isPending ? (
                                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                              ) : (
                                <XCircle className="h-4 w-4 mr-1" />
                              )}
                              Visszavonás
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Basic Info */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        Alapadatok
                      </h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Cégnév:</span>
                          <p className="font-medium">{selectedCompany.legal_name}</p>
                        </div>
                        {selectedCompany.trade_name && (
                          <div>
                            <span className="text-muted-foreground">Kereskedelmi név:</span>
                            <p className="font-medium">{selectedCompany.trade_name}</p>
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">Cégforma:</span>
                          <p className="font-medium">{COMPANY_TYPE_LABELS[selectedCompany.company_type as CompanyType] || selectedCompany.company_type}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Adószám:</span>
                          <p className="font-medium font-mono">{selectedCompany.tax_number || '-'}</p>
                        </div>
                        {selectedCompany.registration_number && (
                          <div>
                            <span className="text-muted-foreground">Cégjegyzékszám:</span>
                            <p className="font-medium font-mono">{selectedCompany.registration_number}</p>
                          </div>
                        )}
                        {selectedCompany.eu_vat_number && (
                          <div>
                            <span className="text-muted-foreground">EU VAT szám:</span>
                            <p className="font-medium font-mono">{selectedCompany.eu_vat_number}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator />

                    {/* Address */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Székhely
                      </h4>
                      <div className="text-sm">
                        <p className="font-medium">
                          {selectedCompany.headquarters_postal_code} {selectedCompany.headquarters_city}
                        </p>
                        <p>{selectedCompany.headquarters_address}</p>
                        <p className="text-muted-foreground">{selectedCompany.headquarters_country}</p>
                      </div>
                    </div>

                    <Separator />

                    {/* Contact */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Elérhetőség
                      </h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {selectedCompany.company_email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span>{selectedCompany.company_email}</span>
                          </div>
                        )}
                        {selectedCompany.company_phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{selectedCompany.company_phone}</span>
                          </div>
                        )}
                        {selectedCompany.website && (
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                            <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                              {selectedCompany.website}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator />

                    {/* Representative */}
                    {selectedCompany.representative_name && (
                      <>
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <User className="h-4 w-4" />
                            Képviselő
                          </h4>
                          <div className="text-sm">
                            <p className="font-medium">{selectedCompany.representative_name}</p>
                            {selectedCompany.representative_title && (
                              <p className="text-muted-foreground">{selectedCompany.representative_title}</p>
                            )}
                            {selectedCompany.representative_email && (
                              <p className="text-muted-foreground">{selectedCompany.representative_email}</p>
                            )}
                          </div>
                        </div>
                        <Separator />
                      </>
                    )}

                    {/* Bank Accounts */}
                    {bankAccounts && bankAccounts.length > 0 && (
                      <>
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <CreditCard className="h-4 w-4" />
                            Bankszámlák
                          </h4>
                          <div className="space-y-3">
                            {bankAccounts.map((account) => (
                              <div key={account.id} className="p-3 bg-muted/50 rounded-lg text-sm">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-medium">{account.bank_name}</span>
                                  {account.is_primary && <Badge variant="outline">Elsődleges</Badge>}
                                </div>
                                <p className="font-mono text-xs">{account.iban}</p>
                                {account.swift_bic && (
                                  <p className="text-muted-foreground text-xs">SWIFT: {account.swift_bic}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                        <Separator />
                      </>
                    )}

                    {/* Documents */}
                    {documents && documents.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Dokumentumok
                        </h4>
                        <div className="space-y-2">
                          {documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-2 bg-muted/50 rounded text-sm">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <span>{doc.file_name}</span>
                              </div>
                              <Badge variant={doc.status === 'verified' ? 'default' : doc.status === 'rejected' ? 'destructive' : 'secondary'}>
                                {doc.status === 'verified' ? 'Ellenőrzött' : doc.status === 'rejected' ? 'Elutasított' : 'Függőben'}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Metadata */}
                    <div className="text-xs text-muted-foreground pt-4 border-t">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>Létrehozva: {selectedCompany.created_at ? format(new Date(selectedCompany.created_at), 'yyyy. MM. dd. HH:mm', { locale: hu }) : '-'}</span>
                        </div>
                        <div>
                          <span>Onboarding: {selectedCompany.onboarding_completed ? 'Befejezve' : `${selectedCompany.onboarding_step || 1}. lépés`}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>

              <TabsContent value="audit">
                <CompanyAuditTimeline companyId={selectedCompany.id} companyName={selectedCompany.legal_name} />
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
