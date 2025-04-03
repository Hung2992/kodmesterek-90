
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Lock, Send } from "lucide-react";
import { cn } from '@/lib/utils';

interface Message {
  id: number;
  sender: string;
  senderInitials: string;
  content: string;
  timestamp: string;
  encrypted: boolean;
  isOwn: boolean;
}

export function EncryptedMessages() {
  const [messages, setMessages] = React.useState<Message[]>([
    {
      id: 1,
      sender: "Kovács Anna",
      senderInitials: "KA",
      content: "Az új kiberbiztonsági protokollt teszteltem. Számos kritikus sérülékenységet találtunk a rendszerben.",
      timestamp: "10:32",
      encrypted: true,
      isOwn: false
    },
    {
      id: 2,
      sender: "Te",
      senderInitials: "NK",
      content: "Küldtem egy részletes jelentést a protokoll hiányosságairól. Kérlek tekintsd át és jelezz vissza.",
      timestamp: "10:45",
      encrypted: true,
      isOwn: true
    },
    {
      id: 3,
      sender: "Kovács Anna",
      senderInitials: "KA",
      content: "Az északi szektorban azonosítottunk egy újabb támadást. A védelmi rendszerek aktiválódtak.",
      timestamp: "11:03",
      encrypted: true,
      isOwn: false
    }
  ]);
  
  const [inputValue, setInputValue] = React.useState("");
  
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    const newMessage: Message = {
      id: messages.length + 1,
      sender: "Te",
      senderInitials: "NK",
      content: inputValue,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      encrypted: true,
      isOwn: true
    };
    
    setMessages([...messages, newMessage]);
    setInputValue("");
  };
  
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium flex items-center">
            <Lock className="h-4 w-4 text-nexus-secondary mr-2" />
            Titkosított Kommunikáció
          </CardTitle>
          <div className="text-xs bg-nexus-secondary/20 text-nexus-secondary px-2 py-0.5 rounded-full">
            Biztonságos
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
                </div>
                
                <div className={cn(
                  "rounded-lg p-2 text-sm",
                  message.isOwn 
                    ? "bg-nexus-primary text-nexus-primary-foreground" 
                    : "bg-nexus/80 border border-nexus-muted/60"
                )}>
                  {message.content}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <form onSubmit={handleSendMessage} className="p-3 border-t border-nexus-muted flex gap-2">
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
      </CardContent>
    </Card>
  );
}
