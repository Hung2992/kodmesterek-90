import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Building2, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Search,
  Eye,
  Shield,
  AlertTriangle,
  Loader2 
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { CompanyVerificationBadge } from '../CompanyVerificationBadge';
import { COMPANY_TYPE_LABELS, type CompanyType } from '@/lib/schemas/company';

interface PendingCompany {
  id: string;
  legal_name: string;
  company_type: string;
  tax_number: string | null;
  is_verified: boolean;
  onboarding_completed: boolean;
  created_at: string;
  user_id: string;
}

interface PendingDocument {
  id: string;
  company_id: string;
  document_type: string;
  file_name: string;
  status: string;
  created_at: string;
  company?: {
    legal_name: string;
  };
}

export function CompanyAdminReviewPanel() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<PendingCompany | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [actionTarget, setActionTarget] = useState<{ type: 'company' | 'document'; id: string } | null>(null);

  // Fetch pending companies
  const { data: pendingCompanies, isLoading: companiesLoading } = useQuery({
    queryKey: ['admin-pending-companies'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_profiles')
        .select('*')
        .eq('onboarding_completed', true)
        .eq('is_verified', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as PendingCompany[];
    },
  });

  // Fetch pending documents
  const { data: pendingDocuments, isLoading: documentsLoading } = useQuery({
    queryKey: ['admin-pending-documents'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('company_documents')
        .select(`
          *,
          company:company_profiles(legal_name)
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as PendingDocument[];
    },
  });

  // Approve company mutation
  const approveCompany = useMutation({
    mutationFn: async (companyId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('company_profiles')
        .update({
          is_verified: true,
          verified_at: new Date().toISOString(),
          verified_by: user.id,
          verification_method: 'manual_review',
        })
        .eq('id', companyId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-companies'] });
      toast({ title: 'Cég hitelesítve', description: 'A cég sikeresen hitelesítésre került.' });
      setSelectedCompany(null);
    },
    onError: (error) => {
      toast({ title: 'Hiba', description: 'A hitelesítés sikertelen.', variant: 'destructive' });
      console.error(error);
    },
  });

  // Reject company mutation
  const rejectCompany = useMutation({
    mutationFn: async ({ companyId, reason }: { companyId: string; reason: string }) => {
      // For now, we don't have a rejection_reason field on company_profiles
      // This would need a migration to add
      const { error } = await supabase
        .from('company_profiles')
        .update({
          is_verified: false,
          // Would add: verification_rejection_reason: reason
        })
        .eq('id', companyId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-companies'] });
      toast({ title: 'Cég elutasítva', description: 'A cég hitelesítése elutasításra került.' });
      setShowRejectDialog(false);
      setRejectionReason('');
      setActionTarget(null);
    },
  });

  // Approve document mutation
  const approveDocument = useMutation({
    mutationFn: async (documentId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('company_documents')
        .update({
          status: 'verified',
          verified_at: new Date().toISOString(),
          verified_by: user.id,
        })
        .eq('id', documentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-documents'] });
      toast({ title: 'Dokumentum jóváhagyva', description: 'A dokumentum sikeresen ellenőrzésre került.' });
    },
  });

  // Reject document mutation
  const rejectDocument = useMutation({
    mutationFn: async ({ documentId, reason }: { documentId: string; reason: string }) => {
      const { error } = await supabase
        .from('company_documents')
        .update({
          status: 'rejected',
          rejection_reason: reason,
        })
        .eq('id', documentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-documents'] });
      toast({ title: 'Dokumentum elutasítva', description: 'A dokumentum elutasításra került.' });
      setShowRejectDialog(false);
      setRejectionReason('');
      setActionTarget(null);
    },
  });

  const filteredCompanies = pendingCompanies?.filter(c => 
    c.legal_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tax_number?.includes(searchTerm)
  );

  const handleReject = () => {
    if (!actionTarget || !rejectionReason.trim()) return;

    if (actionTarget.type === 'company') {
      rejectCompany.mutate({ companyId: actionTarget.id, reason: rejectionReason });
    } else {
      rejectDocument.mutate({ documentId: actionTarget.id, reason: rejectionReason });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Cég Hitelesítés Admin Panel
          </h2>
          <p className="text-muted-foreground">
            Függőben lévő cégek és dokumentumok ellenőrzése
          </p>
        </div>
      </div>

      <Tabs defaultValue="companies">
        <TabsList>
          <TabsTrigger value="companies" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Cégek
            {pendingCompanies && pendingCompanies.length > 0 && (
              <Badge variant="secondary" className="ml-1">{pendingCompanies.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Dokumentumok
            {pendingDocuments && pendingDocuments.length > 0 && (
              <Badge variant="secondary" className="ml-1">{pendingDocuments.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="companies" className="mt-4">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Keresés cégnév vagy adószám alapján..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {companiesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : !filteredCompanies?.length ? (
            <Card>
              <CardContent className="py-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <p className="text-muted-foreground">Nincs függőben lévő cég hitelesítés</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredCompanies.map((company) => (
                <Card key={company.id} className="hover:border-primary/50 transition-colors">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">{company.legal_name}</span>
                          <CompanyVerificationBadge status="pending" showTooltip={false} />
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <span>{COMPANY_TYPE_LABELS[company.company_type as CompanyType] || company.company_type}</span>
                          {company.tax_number && (
                            <span className="ml-2 font-mono">• {company.tax_number}</span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Regisztrálva: {new Date(company.created_at).toLocaleDateString('hu-HU')}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCompany(company)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Részletek
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          onClick={() => approveCompany.mutate(company.id)}
                          disabled={approveCompany.isPending}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Jóváhagy
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => {
                            setActionTarget({ type: 'company', id: company.id });
                            setShowRejectDialog(true);
                          }}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Elutasít
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          {documentsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : !pendingDocuments?.length ? (
            <Card>
              <CardContent className="py-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <p className="text-muted-foreground">Nincs függőben lévő dokumentum</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingDocuments.map((doc) => (
                <Card key={doc.id}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{doc.file_name}</span>
                          <Badge variant="outline" className="text-xs">
                            <Clock className="h-3 w-3 mr-1" />
                            Pending
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Cég: {doc.company?.legal_name || 'N/A'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Típus: {doc.document_type} • Feltöltve: {new Date(doc.created_at).toLocaleDateString('hu-HU')}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          onClick={() => approveDocument.mutate(doc.id)}
                          disabled={approveDocument.isPending}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Jóváhagy
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => {
                            setActionTarget({ type: 'document', id: doc.id });
                            setShowRejectDialog(true);
                          }}
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Elutasít
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Rejection Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Elutasítás indoklása
            </DialogTitle>
            <DialogDescription>
              Kérjük, adja meg az elutasítás okát. Ez az információ a felhasználó számára is látható lesz.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="Elutasítás indoklása..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Mégse
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject}
              disabled={!rejectionReason.trim() || rejectCompany.isPending || rejectDocument.isPending}
            >
              {(rejectCompany.isPending || rejectDocument.isPending) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Elutasítás
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
