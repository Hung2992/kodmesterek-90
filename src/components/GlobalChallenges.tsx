
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Inbox } from 'lucide-react';

export function GlobalChallenges() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Globális Kihívások</h2>
      </div>
      <Card className="bg-nexus-muted border-nexus-muted">
        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Inbox className="h-10 w-10 mb-2 opacity-40" />
          <p className="text-sm">Nincs elérhető adat</p>
          <p className="text-xs mt-1">Az adatok a valós rendszer használatával töltődnek fel</p>
        </CardContent>
      </Card>
    </div>
  );
}
