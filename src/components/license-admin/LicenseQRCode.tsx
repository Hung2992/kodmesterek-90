
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, QrCode } from "lucide-react";
import QRCode from 'qrcode';

interface LicenseQRCodeProps {
  token: string;
  owner: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const LicenseQRCode: React.FC<LicenseQRCodeProps> = ({
  token,
  owner,
  isOpen,
  onOpenChange
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (isOpen && token) {
      generateQRCode();
    }
  }, [isOpen, token]);

  const generateQRCode = async () => {
    setIsGenerating(true);
    try {
      // Generate QR code with license token
      const qrData = {
        token,
        owner,
        type: 'QBankShield-License',
        generated: new Date().toISOString()
      };
      
      const qrString = JSON.stringify(qrData);
      const url = await QRCode.toDataURL(qrString, {
        width: 300,
        margin: 2,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        }
      });
      
      setQrCodeUrl(url);
    } catch (error) {
      console.error('QR code generation failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadQRCode = () => {
    if (qrCodeUrl) {
      const link = document.createElement('a');
      link.download = `qbank-license-${owner}-qr.png`;
      link.href = qrCodeUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-blue-600" />
            Licenc QR Kód
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">
              Tulajdonos: <span className="font-medium">{owner}</span>
            </p>
          </div>
          
          <div className="flex justify-center p-4 bg-white border-2 border-dashed border-gray-200 rounded-lg">
            {isGenerating ? (
              <div className="w-64 h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : qrCodeUrl ? (
              <img 
                src={qrCodeUrl} 
                alt="License QR Code" 
                className="max-w-full h-auto"
              />
            ) : (
              <div className="w-64 h-64 flex items-center justify-center text-gray-400">
                QR kód generálása...
              </div>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={downloadQRCode} 
              disabled={!qrCodeUrl}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              PNG letöltés
            </Button>
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Bezárás
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
