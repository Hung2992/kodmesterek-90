
import React from 'react';
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Lock, Shield, AlertTriangle, Trash2 } from "lucide-react";
import { cn } from '@/lib/utils';
import { Message } from '@/types/message';
import { Button } from "@/components/ui/button";

interface MessageItemProps {
  message: Message;
  showEncrypted: boolean;
  onDelete: (id: number) => void;
}

export function MessageItem({ message, showEncrypted, onDelete }: MessageItemProps) {
  if (message.isDeleted) {
    return (
      <div className="flex items-center justify-center my-2">
        <span className="text-xs text-muted-foreground italic px-2 py-1 bg-muted/30 rounded">
          Üzenet törölve
        </span>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "flex items-start gap-2 group",
        message.isOwn ? "flex-row-reverse" : ""
      )}
    >
      <Avatar className="h-8 w-8 mt-1">
        <AvatarFallback className={message.isOwn ? "bg-nexus-primary/20 text-nexus-primary" : "bg-nexus-muted/80"}>
          {message.senderInitials}
        </AvatarFallback>
      </Avatar>
      
      <div className="space-y-1 max-w-[80%] relative">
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
        
        {message.isOwn && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute -right-10 top-0 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => onDelete(message.id)}
            title="Üzenet törlése"
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        )}
      </div>
    </div>
  );
}

function getSecurityBadge(level: 'high' | 'medium' | 'low') {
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
}
