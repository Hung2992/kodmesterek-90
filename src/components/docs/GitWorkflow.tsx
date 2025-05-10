
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * GitWorkflow komponens - A Git munkafolyamatot és ágstratégiát dokumentáló komponens
 */
export const GitWorkflow = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Git Workflow</CardTitle>
        <CardDescription>Branch strategy and pull request guidelines</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-4">Ágstratégia</h3>
          
          <div className="space-y-4">
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-600"></div>
                <h4 className="font-semibold">main</h4>
              </div>
              <p className="text-sm text-muted-foreground ml-5">Stabil, éles verziók</p>
            </div>
            
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                <h4 className="font-semibold">dev</h4>
              </div>
              <p className="text-sm text-muted-foreground ml-5">Aktív fejlesztés, staging</p>
            </div>
            
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-600"></div>
                <h4 className="font-semibold">feature/[modulnév]</h4>
              </div>
              <p className="text-sm text-muted-foreground ml-5">Új funkciók fejlesztése</p>
            </div>
            
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-600"></div>
                <h4 className="font-semibold">fix/[hiba]</h4>
              </div>
              <p className="text-sm text-muted-foreground ml-5">Hibajavítás</p>
            </div>
          </div>
          
          <Separator className="my-6" />
          
          <h3 className="text-xl font-semibold mb-4">Pull Request folyamat</h3>
          
          <div className="space-y-2 ml-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-800 font-medium">1</div>
              <p>PR-k kötelezőek minden merge előtt</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-800 font-medium">2</div>
              <p>Minimum 1 review szükséges</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-800 font-medium">3</div>
              <p>CI tesztek sikeresek legyenek</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-800 font-medium">4</div>
              <p>Tartalmazzon részletes leírást a változásokról</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
