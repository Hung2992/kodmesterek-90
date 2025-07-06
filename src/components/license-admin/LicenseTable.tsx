
import React, { useState } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  QrCode, 
  Copy, 
  MoreVertical, 
  Trash2, 
  RefreshCw 
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LicenseQRCode } from './LicenseQRCode';
import { LicenseListItem, truncateToken, revokeLicense, updateLicenseStatus } from '@/lib/license/admin';
import { LicenseStatus } from '@/lib/license/types';
import { useToast } from '@/hooks/use-toast';

interface LicenseTableProps {
  licenses: LicenseListItem[];
  onRefresh: () => void;
}

export const LicenseTable: React.FC<LicenseTableProps> = ({ 
  licenses, 
  onRefresh 
}) => {
  const [qrModal, setQrModal] = useState<{ isOpen: boolean; license?: LicenseListItem }>({
    isOpen: false
  });
  const { toast } = useToast();

  const getStatusBadge = (status: LicenseStatus) => {
    switch (status) {
      case 'valid':
        return <Badge className="bg-green-500 text-white">✅ Érvényes</Badge>;
      case 'expired':
        return <Badge className="bg-red-500 text-white">⏰ Lejárt</Badge>;
      case 'invalid':
        return <Badge className="bg-gray-500 text-white">❌ Érvénytelen</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 text-white">⏳ Függőben</Badge>;
      default:
        return <Badge className="bg-gray-400 text-white">❓ Ismeretlen</Badge>;
    }
  };

  const getLevelBadge = (level?: string) => {
    if (!level) return null;
    
    const colors = {
      basic: 'bg-blue-100 text-blue-800',
      pro: 'bg-purple-100 text-purple-800',
      enterprise: 'bg-gold-100 text-gold-800'
    };
    
    return (
      <Badge className={colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {level.toUpperCase()}
      </Badge>
    );
  };

  const copyToken = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token);
      toast({
        title: "Token másolva!",
        description: "A licenc token a vágólapra került.",
      });
    } catch (error) {
      toast({
        title: "Másolás sikertelen",
        description: "Nem sikerült a token másolása.",
        variant: "destructive"
      });
    }
  };

  const handleRevokeLicense = async (licenseId: string, owner: string) => {
    try {
      await revokeLicense(licenseId);
      toast({
        title: "Licenc visszavonva",
        description: `${owner} licence sikeresen visszavonva.`,
      });
      onRefresh();
    } catch (error) {
      toast({
        title: "Hiba",
        description: "Nem sikerült a licenc visszavonása.",
        variant: "destructive"
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('hu-HU');
  };

  const openQRModal = (license: LicenseListItem) => {
    setQrModal({ isOpen: true, license });
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tulajdonos</TableHead>
              <TableHead>Token</TableHead>
              <TableHead>Jogosultság</TableHead>
              <TableHead>Státusz</TableHead>
              <TableHead>Lejárat</TableHead>
              <TableHead>QR</TableHead>
              <TableHead className="w-[50px]">Műveletek</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {licenses.map((license) => (
              <TableRow key={license.id}>
                <TableCell className="font-medium">
                  {license.owner}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {truncateToken(license.token)}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToken(license.token)}
                      className="h-6 w-6 p-0"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
                <TableCell>
                  {getLevelBadge(license.level)}
                </TableCell>
                <TableCell>
                  {getStatusBadge(license.status)}
                </TableCell>
                <TableCell>
                  {formatDate(license.expiresAt)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openQRModal(license)}
                    className="h-8 w-8 p-0"
                  >
                    <QrCode className="h-4 w-4" />
                  </Button>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem 
                        onClick={() => handleRevokeLicense(license.id, license.owner)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Visszavonás
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {qrModal.license && (
        <LicenseQRCode
          token={qrModal.license.token}
          owner={qrModal.license.owner}
          isOpen={qrModal.isOpen}
          onOpenChange={(open) => setQrModal({ isOpen: open, license: open ? qrModal.license : undefined })}
        />
      )}
    </>
  );
};
