import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Inbox } from "lucide-react";

export function TeamExpertise() {
  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-md font-medium">Csapat Szakértelem</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Inbox className="h-10 w-10 mb-2 opacity-40" />
          <p className="text-sm">Nincs szakértelem adat</p>
          <p className="text-xs mt-1">A csapat készségei a HR modulban kezelhetők</p>
        </div>
      </CardContent>
    </Card>
  );
}
