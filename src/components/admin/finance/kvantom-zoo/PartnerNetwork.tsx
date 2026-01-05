import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Handshake, 
  Building, 
  CreditCard,
  Globe,
  TrendingUp,
  Star,
  MapPin,
  Phone
} from "lucide-react";

interface Partner {
  id: string;
  name: string;
  type: "acquirer" | "bank" | "psp" | "processor";
  country: string;
  status: "active" | "pending" | "inactive";
  volume: number;
  rating: number;
  contact: string;
}

const partners: Partner[] = [
  {
    id: "otp",
    name: "OTP Bank",
    type: "acquirer",
    country: "🇭🇺 Magyarország",
    status: "active",
    volume: 45000000,
    rating: 4.8,
    contact: "+36 1 366 6388"
  },
  {
    id: "erste",
    name: "Erste Bank",
    type: "bank",
    country: "🇭🇺 Magyarország",
    status: "active",
    volume: 32000000,
    rating: 4.6,
    contact: "+36 1 298 0222"
  },
  {
    id: "raiffeisen",
    name: "Raiffeisen Bank",
    type: "bank",
    country: "🇭🇺 Magyarország",
    status: "active",
    volume: 18000000,
    rating: 4.5,
    contact: "+36 1 477 7777"
  },
  {
    id: "paypal",
    name: "PayPal Europe",
    type: "psp",
    country: "🇪🇺 EU",
    status: "active",
    volume: 28000000,
    rating: 4.7,
    contact: "merchant@paypal.com"
  },
  {
    id: "adyen",
    name: "Adyen",
    type: "psp",
    country: "🇳🇱 Hollandia",
    status: "pending",
    volume: 0,
    rating: 4.9,
    contact: "support@adyen.com"
  },
  {
    id: "worldline",
    name: "Worldline",
    type: "processor",
    country: "🇫🇷 Franciaország",
    status: "active",
    volume: 15000000,
    rating: 4.4,
    contact: "+33 1 42 99 42 00"
  }
];

export function PartnerNetwork() {
  const getTypeLabel = (type: Partner["type"]) => {
    switch (type) {
      case "acquirer": return { label: "Acquirer", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" };
      case "bank": return { label: "Bank", color: "bg-green-500/20 text-green-400 border-green-500/30" };
      case "psp": return { label: "PSP", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" };
      case "processor": return { label: "Processor", color: "bg-orange-500/20 text-orange-400 border-orange-500/30" };
    }
  };

  const getStatusBadge = (status: Partner["status"]) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Aktív</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Függőben</Badge>;
      case "inactive":
        return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">Inaktív</Badge>;
    }
  };

  const totalVolume = partners.reduce((sum, p) => sum + p.volume, 0);
  const activePartners = partners.filter(p => p.status === "active").length;
  const avgRating = partners.filter(p => p.rating > 0).reduce((sum, p) => sum + p.rating, 0) / partners.filter(p => p.rating > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500">
            <Handshake className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Partner hálózat</h3>
            <p className="text-muted-foreground text-sm">Acquirerek, bankok, PSP-k</p>
          </div>
        </div>
        <Button className="bg-gradient-to-r from-indigo-500 to-purple-500">
          <Building className="h-4 w-4 mr-2" />
          Új partner
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-green-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Aktív partnerek</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-400">{activePartners}</p>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Összes forgalom</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-blue-400">{(totalVolume / 1000000).toFixed(1)}M Ft</p>
          </CardContent>
        </Card>

        <Card className="border-purple-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Átlag értékelés</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-purple-400">{avgRating.toFixed(1)}</p>
              <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-500/20">
          <CardHeader className="pb-2">
            <CardDescription>Országok</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-400">{new Set(partners.map(p => p.country)).size}</p>
          </CardContent>
        </Card>
      </div>

      {/* Partners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {partners.map(partner => {
          const typeInfo = getTypeLabel(partner.type);
          const volumePercentage = totalVolume > 0 ? (partner.volume / totalVolume) * 100 : 0;
          
          return (
            <Card key={partner.id} className="border-purple-500/20 hover:border-purple-500/40 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20">
                      <Building className="h-6 w-6 text-purple-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{partner.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge className={typeInfo.color}>{typeInfo.label}</Badge>
                        {getStatusBadge(partner.status)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="font-medium">{partner.rating}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {partner.country}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {partner.contact}
                  </div>
                  
                  {partner.volume > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Forgalom</span>
                        <span className="font-medium">{(partner.volume / 1000000).toFixed(1)}M Ft</span>
                      </div>
                      <Progress value={volumePercentage} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">{volumePercentage.toFixed(1)}% az összesből</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
