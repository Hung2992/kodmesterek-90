
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, Inbox } from "lucide-react";

export function EncryptedMessages() {
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Titkosított Üzenetek</CardTitle>
          <Lock className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Inbox className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Nincs üzenet</p>
          <p className="text-xs mt-1">Az üzenetek a valós kommunikáció során jelennek meg</p>
        </div>
      </CardContent>
    </Card>
  );
}
