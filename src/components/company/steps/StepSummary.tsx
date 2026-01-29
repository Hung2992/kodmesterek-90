import { Loader2, ArrowLeft, CheckCircle2, Building2, MapPin, User, CreditCard, Shield, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useCompanyProfile, useCompanyBankAccounts, useOnboardingProgress } from '@/hooks/useCompany';
import { COMPANY_TYPE_LABELS, CompanyType } from '@/lib/schemas/company';

interface StepSummaryProps {
  onComplete: () => void;
  onBack: () => void;
}

export function StepSummary({ onComplete, onBack }: StepSummaryProps) {
  const { data: company, isLoading: companyLoading } = useCompanyProfile();
  const { data: bankAccounts, isLoading: accountsLoading } = useCompanyBankAccounts(company?.id);
  const { isAdvancing } = useOnboardingProgress();

  const isLoading = companyLoading || accountsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <p className="text-muted-foreground">Nincs cégprofil. Kérjük, töltse ki az előző lépéseket.</p>
      </div>
    );
  }

  const companyTypeLabel = COMPANY_TYPE_LABELS[company.company_type as CompanyType] || company.company_type;

  // Check completeness
  const hasBasicInfo = !!company.legal_name && !!company.company_type;
  const hasAddress = !!company.headquarters_city && !!company.headquarters_address;
  const hasRepresentative = !!company.representative_name && !!company.representative_title;
  const hasBankAccount = bankAccounts && bankAccounts.length > 0;

  const isComplete = hasBasicInfo && hasAddress && hasRepresentative && hasBankAccount;

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">Adatok ellenőrzése</h3>
        <p className="text-muted-foreground">
          Kérjük, ellenőrizze az alábbiakat a befejezés előtt.
        </p>
      </div>

      {/* Basic Info Section */}
      <Card className={hasBasicInfo ? 'border-green-500/20' : 'border-yellow-500/20'}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Cégadatok
            </CardTitle>
            {hasBasicInfo ? (
              <Badge variant="outline" className="text-green-600 border-green-500">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Kitöltve
              </Badge>
            ) : (
              <Badge variant="outline" className="text-yellow-600 border-yellow-500">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Hiányos
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cégnév:</span>
            <span className="font-medium">{company.legal_name}</span>
          </div>
          {company.trade_name && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Kereskedelmi név:</span>
              <span>{company.trade_name}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cégforma:</span>
            <span>{companyTypeLabel}</span>
          </div>
          {company.tax_number && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Adószám:</span>
              <span className="font-mono">{company.tax_number}</span>
            </div>
          )}
          {company.registration_number && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cégjegyzékszám:</span>
              <span className="font-mono">{company.registration_number}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Address Section */}
      <Card className={hasAddress ? 'border-green-500/20' : 'border-yellow-500/20'}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Székhely és elérhetőségek
            </CardTitle>
            {hasAddress ? (
              <Badge variant="outline" className="text-green-600 border-green-500">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Kitöltve
              </Badge>
            ) : (
              <Badge variant="outline" className="text-yellow-600 border-yellow-500">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Hiányos
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cím:</span>
            <span className="text-right">
              {company.headquarters_postal_code} {company.headquarters_city}, {company.headquarters_address}
            </span>
          </div>
          {company.company_email && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">E-mail:</span>
              <span>{company.company_email}</span>
            </div>
          )}
          {company.company_phone && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Telefon:</span>
              <span>{company.company_phone}</span>
            </div>
          )}
          {company.website && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Weboldal:</span>
              <span>{company.website}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Representative Section */}
      <Card className={hasRepresentative ? 'border-green-500/20' : 'border-yellow-500/20'}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" />
              Törvényes képviselő
            </CardTitle>
            {hasRepresentative ? (
              <Badge variant="outline" className="text-green-600 border-green-500">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Kitöltve
              </Badge>
            ) : (
              <Badge variant="outline" className="text-yellow-600 border-yellow-500">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Hiányos
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Név:</span>
            <span className="font-medium">{company.representative_name || '-'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Beosztás:</span>
            <span>{company.representative_title || '-'}</span>
          </div>
          {company.representative_email && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">E-mail:</span>
              <span>{company.representative_email}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bank Account Section */}
      <Card className={hasBankAccount ? 'border-green-500/20' : 'border-yellow-500/20'}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Bankszámla
            </CardTitle>
            {hasBankAccount ? (
              <Badge variant="outline" className="text-green-600 border-green-500">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                {bankAccounts.length} számla
              </Badge>
            ) : (
              <Badge variant="outline" className="text-yellow-600 border-yellow-500">
                <AlertTriangle className="h-3 w-3 mr-1" />
                Hiányzik
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {bankAccounts?.map((account, index) => (
            <div key={account.id} className="space-y-1">
              {index > 0 && <Separator className="my-2" />}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bank:</span>
                <span className="font-medium">{account.bank_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">IBAN:</span>
                <span className="font-mono text-xs">{account.iban}</span>
              </div>
            </div>
          ))}
          {!hasBankAccount && (
            <p className="text-muted-foreground">Nincs bankszámla hozzáadva</p>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* Verification Notice */}
      <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <div className="flex gap-3">
          <Shield className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-700 dark:text-blue-300">Ellenőrzési folyamat</h4>
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
              A befejezés után a megadott adatokat rendszerünk ellenőrzi. A verifikáció akár 1-2 munkanapot is igénybe vehet.
              Addig is a legtöbb funkció elérhető lesz.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Vissza
        </Button>
        <Button 
          onClick={onComplete} 
          disabled={!isComplete || isAdvancing}
          className="bg-green-600 hover:bg-green-700"
        >
          {isAdvancing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          <CheckCircle2 className="mr-2 h-4 w-4" />
          Befejezés
        </Button>
      </div>

      {!isComplete && (
        <p className="text-center text-sm text-yellow-600">
          Kérjük, töltse ki az összes kötelező adatot a befejezéshez.
        </p>
      )}
    </div>
  );
}
