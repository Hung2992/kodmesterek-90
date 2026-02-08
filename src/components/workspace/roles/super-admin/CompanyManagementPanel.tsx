import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
  AlertTriangle
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { CompanyVerificationBadge } from '@/components/company/CompanyVerificationBadge';
import { COMPANY_TYPE_LABELS, type CompanyType } from '@/lib/schemas/company';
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
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [selectedCompany, setSelectedCompany] = useState<CompanyProfile | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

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

  // Verify company mutation
  const verifyCompany = useMutation({
    mutationFn: async (companyId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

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
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-companies'] });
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
      const { error } = await supabase
        .from('company_profiles')
        .update({
          is_verified: false,
          verified_at: null,
          verified_by: null,
        })
        .eq('id', companyId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['super-admin-companies'] });
      toast({ title: 'Hitelesítés visszavonva', description: 'A cég hitelesítése visszavonásra került.' });
      setShowDetailsDialog(false);
    },
    onError: () => {
      toast({ title: 'Hiba', description: 'A visszavonás sikertelen.', variant: 'destructive' });
    },
  });

  const filteredCompanies = companies?.filter(c =>
    c.legal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tax_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.trade_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.headquarters_city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (company: CompanyProfile) => {
    if (company.is_verified) {
      return <Badge variant="default" className="bg-primary/10 text-primary border-primary/20">Hitelesített</Badge>;
    }
    if (company.onboarding_completed) {
      return <Badge variant="secondary" className="bg-accent text-accent-foreground">Jóváhagyásra vár</Badge>;
    }
    return <Badge variant="outline" className="text-muted-foreground">Onboarding folyamatban</Badge>;
  };

  const stats = {
    total: companies?.length || 0,
    verified: companies?.filter(c => c.is_verified).length || 0,
    pending: companies?.filter(c => c.onboarding_completed && !c.is_verified).length || 0,
    inProgress: companies?.filter(c => !c.onboarding_completed).length || 0,
  };

  const openDetails = (company: CompanyProfile) => {
    setSelectedCompany(company);
    setShowDetailsDialog(true);
  };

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
              {filteredCompanies.map((company) => (
                <Card key={company.id} className="hover:border-primary/50 transition-colors cursor-pointer" onClick={() => openDetails(company)}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">{company.legal_name}</span>
                          {company.trade_name && (
                            <span className="text-sm text-muted-foreground">({company.trade_name})</span>
                          )}
                          {getStatusBadge(company)}
                        </div>
                        <div className="text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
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
                        <div className="text-xs text-muted-foreground">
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
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              {selectedCompany?.legal_name}
            </DialogTitle>
            <DialogDescription>
              Részletes cégadatok és dokumentumok
            </DialogDescription>
          </DialogHeader>

          {selectedCompany && (
            <ScrollArea className="max-h-[60vh] pr-4">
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
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
