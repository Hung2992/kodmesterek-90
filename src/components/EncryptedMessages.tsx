
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Lock, Send, Shield, Eye, AlertTriangle } from "lucide-react";
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: number;
  sender: string;
  senderInitials: string;
  content: string;
  encryptedContent?: string;
  timestamp: string;
  encrypted: boolean;
  isOwn: boolean;
  securityLevel?: 'high' | 'medium' | 'low';
}

export function EncryptedMessages() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "Kovács Anna",
      senderInitials: "KA",
      content: "Az új kiberbiztonsági protokollt teszteltem. Számos kritikus sérülékenységet találtunk a rendszerben.",
      encryptedContent: "KJ38fj$#Lk*9Fjl2@#$kfj3%6JKF*3kfj3k$f",
      timestamp: "10:32",
      encrypted: true,
      isOwn: false,
      securityLevel: 'high'
    },
    {
      id: 2,
      sender: "Te",
      senderInitials: "NK",
      content: "Küldtem egy részletes jelentést a protokoll hiányosságairól. Kérlek tekintsd át és jelezz vissza.",
      encryptedContent: "98JF*#$kfj3k$f3kLKJ4#$89fJF*$#YHk3^%k",
      timestamp: "10:45",
      encrypted: true,
      isOwn: true,
      securityLevel: 'high'
    },
    {
      id: 3,
      sender: "Kovács Anna",
      senderInitials: "KA",
      content: "Az északi szektorban azonosítottunk egy újabb támadást. A védelmi rendszerek aktiválódtak.",
      encryptedContent: "L$K4jf93#$JF*4j5k$#RF3kfj3k$f4$#JK",
      timestamp: "11:03",
      encrypted: true,
      isOwn: false,
      securityLevel: 'medium'
    }
  ]);
  
  const [inputValue, setInputValue] = useState("");
  const [showEncrypted, setShowEncrypted] = useState(false);
  const [encryptionLevel, setEncryptionLevel] = useState<'high' | 'medium' | 'low'>('high');
  
  // Mock encryption function - in a real system this would use actual encryption algorithms
  const encryptMessage = (message: string): string => {
    // Simple mock encryption - in real life this would be an actual encryption algorithm
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let encrypted = '';
    for (let i = 0; i < message.length * 1.5; i++) {
      encrypted += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return encrypted;
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    const encrypted = encryptMessage(inputValue);
    
    const newMessage: Message = {
      id: messages.length + 1,
      sender: "Te",
      senderInitials: "NK",
      content: inputValue,
      encryptedContent: encrypted,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      encrypted: true,
      isOwn: true,
      securityLevel: encryptionLevel
    };
    
    setMessages([...messages, newMessage]);
    setInputValue("");

    toast({
      title: "Üzenet elküldve",
      description: "Az üzenet titkosítva lett end-to-end protokoll használatával.",
      duration: 3000,
    });
  };

  const getSecurityBadge = (level: 'high' | 'medium' | 'low' | undefined) => {
    switch(level) {
      case 'high':
        return <Badge className="bg-green-600 text-white hover:bg-green-700 flex items-center gap-1">
          <Shield className="w-3 h-3" /> Magas
        </Badge>;
      case 'medium':
        return <Badge className="bg-yellow-600 text-white hover:bg-yellow-700 flex items-center gap-1">
          <Shield className="w-3 h-3" /> Közepes
        </Badge>;
      case 'low':
        return <Badge className="bg-red-600 text-white hover:bg-red-700 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" /> Alacsony
        </Badge>;
      default:
        return null;
    }
  };
  
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium flex items-center">
            <Lock className="h-4 w-4 text-nexus-secondary mr-2" />
            Titkosított Kommunikáció
          </CardTitle>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowEncrypted(!showEncrypted)}
              className="text-xs bg-nexus-muted hover:bg-nexus/80 border border-nexus-muted px-2 py-1 rounded-md flex items-center gap-1"
            >
              <Eye className="w-3 h-3" />
              {showEncrypted ? 'Olvasható' : 'Titkosított'}
            </button>
            <div className="text-xs bg-nexus-secondary/20 text-nexus-secondary px-2 py-0.5 rounded-full">
              Biztonságos
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden flex flex-col p-0">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={cn(
                "flex items-start gap-2",
                message.isOwn ? "flex-row-reverse" : ""
              )}
            >
              <Avatar className="h-8 w-8 mt-1">
                <AvatarFallback className={message.isOwn ? "bg-nexus-primary/20 text-nexus-primary" : "bg-nexus-muted/80"}>{message.senderInitials}</AvatarFallback>
              </Avatar>
              
              <div className="space-y-1 max-w-[80%]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium">{message.sender}</span>
                  <span className="text-xs text-muted-foreground">{message.timestamp}</span>
                  {message.encrypted && (
                    <Lock className="h-3 w-3 text-nexus-secondary" />
                  )}
                  {message.securityLevel && getSecurityBadge(message.securityLevel)}
                </div>
                
                <div className={cn(
                  "rounded-lg p-2 text-sm",
                  message.isOwn 
                    ? "bg-nexus-primary text-nexus-primary-foreground" 
                    : "bg-nexus/80 border border-nexus-muted/60"
                )}>
                  {showEncrypted && message.encryptedContent ? message.encryptedContent : message.content}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-3 border-t border-nexus-muted">
          <div className="mb-2 flex justify-between items-center">
            <div className="text-xs text-muted-foreground">Titkosítási szint:</div>
            <div className="flex gap-2">
              <button 
                onClick={() => setEncryptionLevel('low')}
                className={cn(
                  "px-2 py-0.5 rounded text-xs",
                  encryptionLevel === 'low' ? "bg-red-600 text-white" : "bg-nexus hover:bg-nexus/80"
                )}
              >
                Alacsony
              </button>
              <button 
                onClick={() => setEncryptionLevel('medium')}
                className={cn(
                  "px-2 py-0.5 rounded text-xs",
                  encryptionLevel === 'medium' ? "bg-yellow-600 text-white" : "bg-nexus hover:bg-nexus/80"
                )}
              >
                Közepes
              </button>
              <button 
                onClick={() => setEncryptionLevel('high')}
                className={cn(
                  "px-2 py-0.5 rounded text-xs",
                  encryptionLevel === 'high' ? "bg-green-600 text-white" : "bg-nexus hover:bg-nexus/80"
                )}
              >
                Magas
              </button>
            </div>
          </div>
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Írj egy titkosított üzenetet..."
              className="flex-1 bg-nexus border border-nexus-muted rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-nexus-secondary"
            />
            <button 
              type="submit"
              className="bg-nexus-primary hover:bg-nexus-primary/90 text-white rounded-md p-1.5 transition-colors"
              disabled={!inputValue.trim()}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
