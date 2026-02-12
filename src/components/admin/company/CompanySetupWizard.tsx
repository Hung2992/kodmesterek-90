import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import {
  Building2,
  CreditCard,
  FileText,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Landmark,
  MapPin,
  Globe,
  User,
  Hash,
  Building,
  Loader2,
  Sparkles
} from "lucide-react";

// Separate schemas for each step
const companyBasicsSchema = z.object({
  name: z.string().min(2, "Cégnév minimum 2 karakter"),
  shortName: z.string().optional(),
  ceoName: z.string().min(3, "Ügyvezető neve kötelező"),
});

const companyTaxSchema = z.object({
  taxNumber: z.string().regex(/^\d{8}-\d-\d{2}$/, "Érvényes adószám: 12345678-1-23"),
  euVatNumber: z.string().regex(/^HU\d{8}$/, "EU VAT: HU12345678").optional().or(z.literal("")),
  registrationNumber: z.string().min(5, "Cégjegyzékszám minimum 5 karakter"),
});

const companyAddressSchema = z.object({
  postalCode: z.string().min(4, "Irányítószám kötelező"),
  city: z.string().min(2, "Város kötelező"),
  address: z.string().min(5, "Cím kötelező"),
  country: z.string().min(2, "Ország kötelező"),
});

const bankSchema = z.object({
  bankName: z.string().min(3, "Bank neve kötelező"),
  accountNumber: z.string().regex(/^\d{8}-\d{8}(-\d{8})?$/, "Bankszámlaszám: 12345678-12345678"),
  iban: z.string().optional().or(z.literal("")),
  swift: z.string().optional().or(z.literal("")),
});

interface WizardData {
  company: {
    name: string;
    shortName: string;
    ceoName: string;
  };
  tax: {
    taxNumber: string;
    euVatNumber: string;
    registrationNumber: string;
  };
  address: {
    postalCode: string;
    city: string;
    address: string;
    country: string;
  };
  bank: {
    bankName: string;
    accountNumber: string;
    iban: string;
    swift: string;
  };
}

const initialData: WizardData = {
  company: { name: "", shortName: "", ceoName: "" },
  tax: { taxNumber: "", euVatNumber: "", registrationNumber: "" },
  address: { postalCode: "", city: "", address: "", country: "Magyarország" },
  bank: { bankName: "", accountNumber: "", iban: "", swift: "" },
};

const STEPS = [
  { id: 1, title: "Alapadatok", icon: Building2, description: "Cég alapinformációi" },
  { id: 2, title: "Adózás", icon: FileText, description: "Adószám és cégjegyzék" },
  { id: 3, title: "Székhely", icon: MapPin, description: "Cím és elérhetőség" },
  { id: 4, title: "Bankszámla", icon: Landmark, description: "Pénzügyi adatok" },
  { id: 5, title: "Összegzés", icon: CheckCircle2, description: "Áttekintés és mentés" },
];

interface CompanySetupWizardProps {
  onComplete: (data: WizardData) => void;
  onCancel?: () => void;
}

export function CompanySetupWizard({ onComplete, onCancel }: CompanySetupWizardProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<WizardData>(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const progress = (step / STEPS.length) * 100;

  const formatTaxNumber = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 8) return digits;
    if (digits.length <= 9) return `${digits.slice(0, 8)}-${digits.slice(8)}`;
    return `${digits.slice(0, 8)}-${digits.slice(8, 9)}-${digits.slice(9, 11)}`;
  };

  const formatAccountNumber = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 8) return digits;
    if (digits.length <= 16) return `${digits.slice(0, 8)}-${digits.slice(8)}`;
    return `${digits.slice(0, 8)}-${digits.slice(8, 16)}-${digits.slice(16, 24)}`;
  };

  const validateStep = (currentStep: number): boolean => {
    try {
      setErrors({});
      switch (currentStep) {
        case 1:
          companyBasicsSchema.parse(data.company);
          break;
        case 2:
          companyTaxSchema.parse(data.tax);
          break;
        case 3:
          companyAddressSchema.parse(data.address);
          break;
        case 4:
          bankSchema.parse(data.bank);
          break;
      }
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleNext = () => {
    if (step < 5 && validateStep(step)) {
      setStep(step + 1);
    } else if (step < 5) {
      toast({
        title: "Hiányos adatok",
        description: "Kérjük, töltse ki a kötelező mezőket",
        variant: "destructive",
      });
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      setErrors({});
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Save company profile to Supabase
      const profilePayload = {
        user_id: user.id,
        legal_name: data.company.name,
        trade_name: data.company.shortName || null,
        representative_name: data.company.ceoName || null,
        tax_number: data.tax.taxNumber || null,
        eu_vat_number: data.tax.euVatNumber || null,
        registration_number: data.tax.registrationNumber || null,
        headquarters_address: data.address.address || null,
        headquarters_city: data.address.city || null,
        headquarters_postal_code: data.address.postalCode || null,
        headquarters_country: data.address.country || "Magyarország",
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
      };

      const { data: profile, error: profileError } = await supabase
        .from('company_profiles')
        .insert(profilePayload)
        .select('id')
        .single();

      if (profileError) throw profileError;

      // Save bank account
      if (data.bank.bankName && data.bank.accountNumber) {
        const { error: bankError } = await supabase
          .from('company_bank_accounts')
          .insert({
            company_id: profile.id,
            bank_name: data.bank.bankName,
            account_holder_name: data.bank.accountNumber,
            iban: data.bank.iban || "",
            swift_bic: data.bank.swift || null,
            is_primary: true,
          });
        if (bankError) throw bankError;
      }

      toast({
        title: "✅ Cég sikeresen létrehozva!",
        description: "Az adatok mentésre kerültek.",
      });

      onComplete(data);
    } catch (error) {
      toast({
        title: "Hiba",
        description: "Nem sikerült menteni az adatokat",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        {STEPS.map((s, index) => (
          <div key={s.id} className="flex items-center">
            <div
              className={`
                flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all
                ${step >= s.id 
                  ? "bg-primary border-primary text-primary-foreground" 
                  : "border-muted-foreground/30 text-muted-foreground"
                }
                ${step === s.id ? "ring-4 ring-primary/20" : ""}
              `}
            >
              {step > s.id ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <s.icon className="h-5 w-5" />
              )}
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`w-12 lg:w-24 h-1 mx-2 rounded ${
                  step > s.id ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <Progress value={progress} className="h-2" />
      <div className="mt-2 text-center">
        <h3 className="font-semibold">{STEPS[step - 1].title}</h3>
        <p className="text-sm text-muted-foreground">{STEPS[step - 1].description}</p>
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name" className="flex items-center gap-2">
          <Building className="h-4 w-4" />
          Cégnév <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="Kvantom Technologies Kft."
          value={data.company.name}
          onChange={(e) => setData({ ...data, company: { ...data.company, name: e.target.value } })}
          className={errors.name ? "border-destructive" : ""}
        />
        {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="shortName" className="flex items-center gap-2">
          <Hash className="h-4 w-4" />
          Rövid név
        </Label>
        <Input
          id="shortName"
          placeholder="Kvantom"
          value={data.company.shortName}
          onChange={(e) => setData({ ...data, company: { ...data.company, shortName: e.target.value } })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ceoName" className="flex items-center gap-2">
          <User className="h-4 w-4" />
          Ügyvezető neve <span className="text-destructive">*</span>
        </Label>
        <Input
          id="ceoName"
          placeholder="Kiss János"
          value={data.company.ceoName}
          onChange={(e) => setData({ ...data, company: { ...data.company, ceoName: e.target.value } })}
          className={errors.ceoName ? "border-destructive" : ""}
        />
        {errors.ceoName && <p className="text-xs text-destructive">{errors.ceoName}</p>}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="taxNumber" className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Adószám <span className="text-destructive">*</span>
        </Label>
        <Input
          id="taxNumber"
          placeholder="12345678-1-23"
          value={data.tax.taxNumber}
          onChange={(e) => setData({ ...data, tax: { ...data.tax, taxNumber: formatTaxNumber(e.target.value) } })}
          className={errors.taxNumber ? "border-destructive" : ""}
          maxLength={13}
        />
        {errors.taxNumber && <p className="text-xs text-destructive">{errors.taxNumber}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="euVatNumber" className="flex items-center gap-2">
          <Globe className="h-4 w-4" />
          EU VAT szám
        </Label>
        <Input
          id="euVatNumber"
          placeholder="HU12345678"
          value={data.tax.euVatNumber}
          onChange={(e) => setData({ ...data, tax: { ...data.tax, euVatNumber: e.target.value.toUpperCase() } })}
          className={errors.euVatNumber ? "border-destructive" : ""}
          maxLength={10}
        />
        {errors.euVatNumber && <p className="text-xs text-destructive">{errors.euVatNumber}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="registrationNumber" className="flex items-center gap-2">
          <Hash className="h-4 w-4" />
          Cégjegyzékszám <span className="text-destructive">*</span>
        </Label>
        <Input
          id="registrationNumber"
          placeholder="01-09-123456"
          value={data.tax.registrationNumber}
          onChange={(e) => setData({ ...data, tax: { ...data.tax, registrationNumber: e.target.value } })}
          className={errors.registrationNumber ? "border-destructive" : ""}
        />
        {errors.registrationNumber && <p className="text-xs text-destructive">{errors.registrationNumber}</p>}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="postalCode">Irányítószám <span className="text-destructive">*</span></Label>
          <Input
            id="postalCode"
            placeholder="1111"
            value={data.address.postalCode}
            onChange={(e) => setData({ ...data, address: { ...data.address, postalCode: e.target.value } })}
            className={errors.postalCode ? "border-destructive" : ""}
            maxLength={10}
          />
          {errors.postalCode && <p className="text-xs text-destructive">{errors.postalCode}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="city">Város <span className="text-destructive">*</span></Label>
          <Input
            id="city"
            placeholder="Budapest"
            value={data.address.city}
            onChange={(e) => setData({ ...data, address: { ...data.address, city: e.target.value } })}
            className={errors.city ? "border-destructive" : ""}
          />
          {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address" className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          Utca, házszám <span className="text-destructive">*</span>
        </Label>
        <Input
          id="address"
          placeholder="Példa utca 123."
          value={data.address.address}
          onChange={(e) => setData({ ...data, address: { ...data.address, address: e.target.value } })}
          className={errors.address ? "border-destructive" : ""}
        />
        {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="country">Ország <span className="text-destructive">*</span></Label>
        <Input
          id="country"
          placeholder="Magyarország"
          value={data.address.country}
          onChange={(e) => setData({ ...data, address: { ...data.address, country: e.target.value } })}
          className={errors.country ? "border-destructive" : ""}
        />
        {errors.country && <p className="text-xs text-destructive">{errors.country}</p>}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="bankName" className="flex items-center gap-2">
          <Landmark className="h-4 w-4" />
          Bank neve <span className="text-destructive">*</span>
        </Label>
        <Input
          id="bankName"
          placeholder="OTP Bank"
          value={data.bank.bankName}
          onChange={(e) => setData({ ...data, bank: { ...data.bank, bankName: e.target.value } })}
          className={errors.bankName ? "border-destructive" : ""}
        />
        {errors.bankName && <p className="text-xs text-destructive">{errors.bankName}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="accountNumber" className="flex items-center gap-2">
          <CreditCard className="h-4 w-4" />
          Bankszámlaszám <span className="text-destructive">*</span>
        </Label>
        <Input
          id="accountNumber"
          placeholder="12345678-12345678"
          value={data.bank.accountNumber}
          onChange={(e) => setData({ ...data, bank: { ...data.bank, accountNumber: formatAccountNumber(e.target.value) } })}
          className={errors.accountNumber ? "border-destructive" : ""}
          maxLength={26}
        />
        {errors.accountNumber && <p className="text-xs text-destructive">{errors.accountNumber}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="iban">IBAN</Label>
        <Input
          id="iban"
          placeholder="HU12 1234 5678 1234 5678 1234 5678"
          value={data.bank.iban}
          onChange={(e) => setData({ ...data, bank: { ...data.bank, iban: e.target.value.toUpperCase() } })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="swift">SWIFT/BIC</Label>
        <Input
          id="swift"
          placeholder="OTPVHUHB"
          value={data.bank.swift}
          onChange={(e) => setData({ ...data, bank: { ...data.bank, swift: e.target.value.toUpperCase() } })}
        />
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <Sparkles className="h-12 w-12 mx-auto text-primary mb-4" />
        <h3 className="text-xl font-bold">Minden adat megadva!</h3>
        <p className="text-muted-foreground">Ellenőrizze az adatokat a mentés előtt</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Cég adatok
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><strong>Név:</strong> {data.company.name}</p>
            <p><strong>Rövid név:</strong> {data.company.shortName || "-"}</p>
            <p><strong>Ügyvezető:</strong> {data.company.ceoName}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Adózási adatok
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><strong>Adószám:</strong> {data.tax.taxNumber}</p>
            <p><strong>EU VAT:</strong> {data.tax.euVatNumber || "-"}</p>
            <p><strong>Cégjegyzék:</strong> {data.tax.registrationNumber}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Székhely
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><strong>Cím:</strong> {data.address.postalCode} {data.address.city}</p>
            <p>{data.address.address}</p>
            <p><strong>Ország:</strong> {data.address.country}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Landmark className="h-4 w-4" />
              Bankszámla
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p><strong>Bank:</strong> {data.bank.bankName}</p>
            <p><strong>Számlaszám:</strong> {data.bank.accountNumber}</p>
            <p><strong>IBAN:</strong> {data.bank.iban || "-"}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary to-secondary">
              <Building2 className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <CardTitle className="text-xl">Cég létrehozása</CardTitle>
              <CardDescription>Enterprise beállítás wizard</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {step} / {STEPS.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {renderStepIndicator()}

        <div className="min-h-[300px]">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
          {step === 5 && renderStep5()}
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <div>
            {onCancel && step === 1 && (
              <Button variant="ghost" onClick={onCancel}>
                Mégse
              </Button>
            )}
            {step > 1 && (
              <Button variant="outline" onClick={handleBack}>
                <ChevronLeft className="h-4 w-4 mr-2" />
                Vissza
              </Button>
            )}
          </div>
          <div>
            {step < 5 ? (
              <Button onClick={handleNext}>
                Tovább
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleComplete} disabled={isSubmitting} className="bg-gradient-to-r from-primary to-secondary">
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                )}
                Cég létrehozása
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
