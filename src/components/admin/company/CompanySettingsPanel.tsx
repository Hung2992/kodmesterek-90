import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import {
  Building2,
  CreditCard,
  FileText,
  Save,
  CheckCircle2,
  AlertTriangle,
  Landmark,
  Receipt,
  MapPin,
  Phone,
  Mail,
  Globe,
  User,
  Hash,
  Building,
  Loader2
} from "lucide-react";

// Validation schemas
const companySchema = z.object({
  name: z.string().min(2, "Cégnév minimum 2 karakter").max(200, "Cégnév maximum 200 karakter"),
  shortName: z.string().max(50, "Rövid név maximum 50 karakter").optional(),
  taxNumber: z.string().regex(/^\d{8}-\d-\d{2}$/, "Érvényes adószám formátum: 12345678-1-23").optional().or(z.literal("")),
  euVatNumber: z.string().regex(/^HU\d{8}$/, "EU VAT formátum: HU12345678").optional().or(z.literal("")),
  registrationNumber: z.string().max(30, "Cégjegyzékszám maximum 30 karakter").optional(),
  address: z.string().max(300, "Cím maximum 300 karakter").optional(),
  city: z.string().max(100, "Város maximum 100 karakter").optional(),
  postalCode: z.string().max(10, "Irányítószám maximum 10 karakter").optional(),
  country: z.string().max(100, "Ország maximum 100 karakter").optional(),
  phone: z.string().max(30, "Telefonszám maximum 30 karakter").optional(),
  email: z.string().email("Érvényes email cím szükséges").optional().or(z.literal("")),
  website: z.string().url("Érvényes URL szükséges").optional().or(z.literal("")),
  ceoName: z.string().max(100, "Vezető neve maximum 100 karakter").optional(),
});

const bankSchema = z.object({
  bankName: z.string().max(100, "Bank neve maximum 100 karakter"),
  accountNumber: z.string().regex(/^\d{8}-\d{8}(-\d{8})?$/, "Érvényes bankszámlaszám formátum: 12345678-12345678 vagy 12345678-12345678-12345678").optional().or(z.literal("")),
  iban: z.string().regex(/^HU\d{2}\d{24}$/, "Érvényes IBAN formátum: HU + 26 számjegy").optional().or(z.literal("")),
  swift: z.string().regex(/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/, "Érvényes SWIFT/BIC kód").optional().or(z.literal("")),
});

interface CompanyData {
  name: string;
  shortName: string;
  taxNumber: string;
  euVatNumber: string;
  registrationNumber: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  ceoName: string;
}

interface BankData {
  bankName: string;
  accountNumber: string;
  iban: string;
  swift: string;
}

export function CompanySettingsPanel() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [companyData, setCompanyData] = useState<CompanyData>({
    name: "",
    shortName: "",
    taxNumber: "",
    euVatNumber: "",
    registrationNumber: "",
    address: "",
    city: "",
    postalCode: "",
    country: "Magyarország",
    phone: "",
    email: "",
    website: "",
    ceoName: "",
  });

  const [bankData, setBankData] = useState<BankData>({
    bankName: "",
    accountNumber: "",
    iban: "",
    swift: "",
  });

  // Load saved data from Supabase
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Load company profile
        const { data: profile } = await supabase
          .from('company_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (profile) {
          setCompanyData({
            name: profile.legal_name || "",
            shortName: profile.trade_name || "",
            taxNumber: profile.tax_number || "",
            euVatNumber: profile.eu_vat_number || "",
            registrationNumber: profile.registration_number || "",
            address: profile.headquarters_address || "",
            city: profile.headquarters_city || "",
            postalCode: profile.headquarters_postal_code || "",
            country: profile.headquarters_country || "Magyarország",
            phone: profile.company_phone || "",
            email: profile.company_email || "",
            website: profile.website || "",
            ceoName: profile.representative_name || "",
          });

          // Load bank account
          const { data: bank } = await supabase
            .from('company_bank_accounts')
            .select('*')
            .eq('company_id', profile.id)
            .eq('is_primary', true)
            .maybeSingle();

          if (bank) {
            setBankData({
              bankName: bank.bank_name || "",
              accountNumber: bank.account_holder_name || "",
              iban: bank.iban || "",
              swift: bank.swift_bic || "",
            });
          }
        }
      } catch (e) {
        console.error("Failed to load company data from database");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const validateCompanyData = (): boolean => {
    try {
      companySchema.parse(companyData);
      setErrors({});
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

  const validateBankData = (): boolean => {
    try {
      bankSchema.parse(bankData);
      setErrors({});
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

  const handleSaveCompany = async () => {
    if (!validateCompanyData()) {
      toast({
        title: "Validációs hiba",
        description: "Kérjük, javítsa a hibás mezőket",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const profilePayload = {
        legal_name: companyData.name,
        trade_name: companyData.shortName || null,
        tax_number: companyData.taxNumber || null,
        eu_vat_number: companyData.euVatNumber || null,
        registration_number: companyData.registrationNumber || null,
        headquarters_address: companyData.address || null,
        headquarters_city: companyData.city || null,
        headquarters_postal_code: companyData.postalCode || null,
        headquarters_country: companyData.country || "Magyarország",
        company_phone: companyData.phone || null,
        company_email: companyData.email || null,
        website: companyData.website || null,
        representative_name: companyData.ceoName || null,
        user_id: user.id,
      };

      const { data: existing } = await supabase
        .from('company_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('company_profiles')
          .update(profilePayload)
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('company_profiles')
          .insert(profilePayload);
        if (error) throw error;
      }

      toast({
        title: "✅ Céges adatok mentve!",
        description: "A céges információk sikeresen frissítve.",
      });
    } catch (error) {
      toast({
        title: "Hiba",
        description: "Nem sikerült menteni az adatokat",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBank = async () => {
    if (!validateBankData()) {
      toast({
        title: "Validációs hiba",
        description: "Kérjük, javítsa a hibás mezőket",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Get company profile ID
      const { data: profile } = await supabase
        .from('company_profiles')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile) {
        toast({
          title: "Hiba",
          description: "Először mentse el a céges adatokat",
          variant: "destructive",
        });
        return;
      }

      const bankPayload = {
        company_id: profile.id,
        bank_name: bankData.bankName,
        account_holder_name: bankData.accountNumber,
        iban: bankData.iban || "",
        swift_bic: bankData.swift || null,
        is_primary: true,
      };

      const { data: existingBank } = await supabase
        .from('company_bank_accounts')
        .select('id')
        .eq('company_id', profile.id)
        .eq('is_primary', true)
        .maybeSingle();

      if (existingBank) {
        const { error } = await supabase
          .from('company_bank_accounts')
          .update(bankPayload)
          .eq('id', existingBank.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('company_bank_accounts')
          .insert(bankPayload);
        if (error) throw error;
      }

      toast({
        title: "✅ Banki adatok mentve!",
        description: "A bankszámla információk sikeresen frissítve.",
      });
    } catch (error) {
      toast({
        title: "Hiba",
        description: "Nem sikerült menteni az adatokat",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const formatTaxNumber = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, "");
    // Format as 12345678-1-23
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

  const isCompanyComplete = companyData.name && companyData.taxNumber && companyData.address;
  const isBankComplete = bankData.bankName && bankData.accountNumber;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Céges Adatok
            </h2>
            <p className="text-muted-foreground text-sm">Vállalati információk és bankszámla kezelése</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isCompanyComplete && isBankComplete ? (
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Teljes profil
            </Badge>
          ) : (
            <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Hiányos adatok
            </Badge>
          )}
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="company" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="company" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            Céges adatok
          </TabsTrigger>
          <TabsTrigger value="bank" className="flex items-center gap-2">
            <Landmark className="h-4 w-4" />
            Bankszámla
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Dokumentumok
          </TabsTrigger>
        </TabsList>

        {/* Company Data Tab */}
        <TabsContent value="company" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Info Card */}
            <Card className="border-indigo-500/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-indigo-500" />
                  Alapadatok
                </CardTitle>
                <CardDescription>Cég alapvető információi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    Cégnév <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="Kvantom Technologies Kft."
                    value={companyData.name}
                    onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shortName" className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    Rövid név
                  </Label>
                  <Input
                    id="shortName"
                    placeholder="Kvantom"
                    value={companyData.shortName}
                    onChange={(e) => setCompanyData({ ...companyData, shortName: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ceoName" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Ügyvezető neve
                  </Label>
                  <Input
                    id="ceoName"
                    placeholder="Kiss János"
                    value={companyData.ceoName}
                    onChange={(e) => setCompanyData({ ...companyData, ceoName: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Tax & Registration Card */}
            <Card className="border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-purple-500" />
                  Adózási adatok
                </CardTitle>
                <CardDescription>Adószám és cégjegyzékszám</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="taxNumber" className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Adószám <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="taxNumber"
                    placeholder="12345678-1-23"
                    value={companyData.taxNumber}
                    onChange={(e) => setCompanyData({ ...companyData, taxNumber: formatTaxNumber(e.target.value) })}
                    className={errors.taxNumber ? "border-red-500" : ""}
                    maxLength={13}
                  />
                  {errors.taxNumber && <p className="text-xs text-red-500">{errors.taxNumber}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="euVatNumber" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    EU VAT szám
                  </Label>
                  <Input
                    id="euVatNumber"
                    placeholder="HU12345678"
                    value={companyData.euVatNumber}
                    onChange={(e) => setCompanyData({ ...companyData, euVatNumber: e.target.value.toUpperCase() })}
                    className={errors.euVatNumber ? "border-red-500" : ""}
                    maxLength={10}
                  />
                  {errors.euVatNumber && <p className="text-xs text-red-500">{errors.euVatNumber}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="registrationNumber" className="flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    Cégjegyzékszám
                  </Label>
                  <Input
                    id="registrationNumber"
                    placeholder="01-09-123456"
                    value={companyData.registrationNumber}
                    onChange={(e) => setCompanyData({ ...companyData, registrationNumber: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Address Card */}
            <Card className="border-blue-500/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-blue-500" />
                  Székhely
                </CardTitle>
                <CardDescription>Cég székhelyének címe</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Irányítószám</Label>
                    <Input
                      id="postalCode"
                      placeholder="1111"
                      value={companyData.postalCode}
                      onChange={(e) => setCompanyData({ ...companyData, postalCode: e.target.value })}
                      maxLength={10}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Város</Label>
                    <Input
                      id="city"
                      placeholder="Budapest"
                      value={companyData.city}
                      onChange={(e) => setCompanyData({ ...companyData, city: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Utca, házszám <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="address"
                    placeholder="Példa utca 123."
                    value={companyData.address}
                    onChange={(e) => setCompanyData({ ...companyData, address: e.target.value })}
                    className={errors.address ? "border-red-500" : ""}
                  />
                  {errors.address && <p className="text-xs text-red-500">{errors.address}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="country">Ország</Label>
                  <Input
                    id="country"
                    placeholder="Magyarország"
                    value={companyData.country}
                    onChange={(e) => setCompanyData({ ...companyData, country: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact Card */}
            <Card className="border-green-500/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Phone className="h-5 w-5 text-green-500" />
                  Elérhetőségek
                </CardTitle>
                <CardDescription>Kapcsolattartási adatok</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Telefonszám
                  </Label>
                  <Input
                    id="phone"
                    placeholder="+36 1 234 5678"
                    value={companyData.phone}
                    onChange={(e) => setCompanyData({ ...companyData, phone: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email cím
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="info@kvantom.hu"
                    value={companyData.email}
                    onChange={(e) => setCompanyData({ ...companyData, email: e.target.value })}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website" className="flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Weboldal
                  </Label>
                  <Input
                    id="website"
                    placeholder="https://kvantom.hu"
                    value={companyData.website}
                    onChange={(e) => setCompanyData({ ...companyData, website: e.target.value })}
                    className={errors.website ? "border-red-500" : ""}
                  />
                  {errors.website && <p className="text-xs text-red-500">{errors.website}</p>}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleSaveCompany}
              disabled={isSaving}
              className="bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Céges adatok mentése
            </Button>
          </div>
        </TabsContent>

        {/* Bank Account Tab */}
        <TabsContent value="bank" className="space-y-6">
          <Card className="border-emerald-500/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Landmark className="h-5 w-5 text-emerald-500" />
                Bankszámla adatok
              </CardTitle>
              <CardDescription>Elsődleges bankszámla információk számlázáshoz</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bankName" className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Bank neve <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="bankName"
                      placeholder="OTP Bank Nyrt."
                      value={bankData.bankName}
                      onChange={(e) => setBankData({ ...bankData, bankName: e.target.value })}
                      className={errors.bankName ? "border-red-500" : ""}
                    />
                    {errors.bankName && <p className="text-xs text-red-500">{errors.bankName}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accountNumber" className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4" />
                      Bankszámlaszám <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="accountNumber"
                      placeholder="12345678-12345678-12345678"
                      value={bankData.accountNumber}
                      onChange={(e) => setBankData({ ...bankData, accountNumber: formatAccountNumber(e.target.value) })}
                      className={errors.accountNumber ? "border-red-500" : "font-mono"}
                      maxLength={26}
                    />
                    {errors.accountNumber && <p className="text-xs text-red-500">{errors.accountNumber}</p>}
                    <p className="text-xs text-muted-foreground">Formátum: 8-8 vagy 8-8-8 számjegy</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="iban" className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      IBAN
                    </Label>
                    <Input
                      id="iban"
                      placeholder="HU42117730161111101800000000"
                      value={bankData.iban}
                      onChange={(e) => setBankData({ ...bankData, iban: e.target.value.toUpperCase().replace(/\s/g, "") })}
                      className={errors.iban ? "border-red-500" : "font-mono"}
                      maxLength={28}
                    />
                    {errors.iban && <p className="text-xs text-red-500">{errors.iban}</p>}
                    <p className="text-xs text-muted-foreground">Nemzetközi utalásokhoz</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="swift" className="flex items-center gap-2">
                      <Hash className="h-4 w-4" />
                      SWIFT/BIC kód
                    </Label>
                    <Input
                      id="swift"
                      placeholder="OTPVHUHB"
                      value={bankData.swift}
                      onChange={(e) => setBankData({ ...bankData, swift: e.target.value.toUpperCase() })}
                      className={errors.swift ? "border-red-500" : "font-mono"}
                      maxLength={11}
                    />
                    {errors.swift && <p className="text-xs text-red-500">{errors.swift}</p>}
                  </div>
                </div>
              </div>

              {/* Preview Card */}
              {bankData.bankName && bankData.accountNumber && (
                <Card className="border-dashed border-emerald-500/30 bg-emerald-500/5">
                  <CardHeader className="pb-2">
                    <CardDescription>Előnézet - Számlán megjelenő adatok</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="font-mono text-sm space-y-1">
                      <p><span className="text-muted-foreground">Bank:</span> {bankData.bankName}</p>
                      <p><span className="text-muted-foreground">Számlaszám:</span> {bankData.accountNumber}</p>
                      {bankData.iban && <p><span className="text-muted-foreground">IBAN:</span> {bankData.iban}</p>}
                      {bankData.swift && <p><span className="text-muted-foreground">SWIFT:</span> {bankData.swift}</p>}
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleSaveBank}
              disabled={isSaving}
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Banki adatok mentése
            </Button>
          </div>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="space-y-6">
          <Card className="border-orange-500/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-orange-500" />
                Céges dokumentumok
              </CardTitle>
              <CardDescription>Fontos vállalati dokumentumok kezelése</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { name: "Cégkivonat", status: "uploaded", date: "2024-01-15" },
                  { name: "Aláírási címpéldány", status: "uploaded", date: "2024-01-15" },
                  { name: "Adóigazolás (NAV)", status: "pending", date: null },
                  { name: "Tulajdonosi nyilatkozat", status: "pending", date: null },
                  { name: "Bankszámla igazolás", status: "uploaded", date: "2024-02-01" },
                  { name: "Alapító okirat", status: "uploaded", date: "2023-06-01" },
                ].map((doc, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-xl border ${
                      doc.status === "uploaded" 
                        ? "border-green-500/30 bg-green-500/5" 
                        : "border-yellow-500/30 bg-yellow-500/5"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{doc.name}</p>
                        {doc.date && (
                          <p className="text-xs text-muted-foreground mt-1">{doc.date}</p>
                        )}
                      </div>
                      {doc.status === "uploaded" ? (
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Feltöltve
                        </Badge>
                      ) : (
                        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Hiányzik
                        </Badge>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-3"
                    >
                      {doc.status === "uploaded" ? "Megtekintés" : "Feltöltés"}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
