import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Inbox } from "lucide-react";

export function WorldMap() {
  return (
    <Card className="bg-nexus-muted border-nexus-muted relative h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-md font-medium">Globális Helyzet</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Inbox className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Nincs geolokációs adat</p>
        </div>
      </CardContent>
    </Card>
  );
}
