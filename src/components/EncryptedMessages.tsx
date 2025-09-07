
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Message } from '@/types/message';
import { MessageList } from './encrypted-messages/MessageList';
import { MessageForm } from './encrypted-messages/MessageForm';
import { DisplayToggle } from './encrypted-messages/DisplayToggle';
import { encryptMessage } from '@/utils/encryption';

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
  
  const [showEncrypted, setShowEncrypted] = useState(false);
  
  const handleSendMessage = async (content: string, securityLevel: 'high' | 'medium' | 'low') => {
    try {
      const encrypted = await encryptMessage(content, securityLevel);
      
      const newMessage: Message = {
        id: messages.length + 1,
        sender: "Te",
        senderInitials: "NK",
        content: content,
        encryptedContent: encrypted,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        encrypted: true,
        isOwn: true,
        securityLevel: securityLevel
      };
      
      setMessages([...messages, newMessage]);

      toast({
        title: "Üzenet elküldve",
        description: `Az üzenet ${securityLevel} szintű AES-256-GCM titkosítással lett védve.`,
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: "Titkosítási hiba",
        description: "Az üzenet titkosítása sikertelen. Kérlek próbáld újra.",
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  const handleDeleteMessage = (id: number) => {
    setMessages(messages.map(message => 
      message.id === id 
        ? { ...message, isDeleted: true } 
        : message
    ));
    
    toast({
      title: "Üzenet törölve",
      description: "Az üzenet sikeresen törölve lett.",
      duration: 3000,
    });
  };

  const toggleEncrypted = () => setShowEncrypted(!showEncrypted);
  
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium flex items-center">
            <Lock className="h-4 w-4 text-nexus-secondary mr-2" />
            Titkosított Kommunikáció
          </CardTitle>
          <div className="flex items-center gap-2">
            <DisplayToggle 
              showEncrypted={showEncrypted} 
              toggleEncrypted={toggleEncrypted}
            />
            <div className="text-xs bg-nexus-secondary/20 text-nexus-secondary px-2 py-0.5 rounded-full">
              Biztonságos
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden flex flex-col p-0">
        <MessageList 
          messages={messages} 
          showEncrypted={showEncrypted} 
          onDeleteMessage={handleDeleteMessage} 
        />
        <MessageForm onSendMessage={handleSendMessage} />
      </CardContent>
    </Card>
  );
}
