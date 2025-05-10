
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

/**
 * CodingStandards komponens - A kódolási konvenciókat és standardokat dokumentáló komponens
 */
export const CodingStandards = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Coding Standards</CardTitle>
        <CardDescription>Code formatting and conventions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-4">Formázás és konvenciók</h3>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="indentation">
              <AccordionTrigger className="text-base font-medium">Indentálás</AccordionTrigger>
              <AccordionContent>
                <p>2 spaces (no tabs)</p>
                <pre className="bg-muted p-2 rounded-md mt-2 overflow-x-auto">
                  <code>{`function example() {
  const value = true;
  if (value) {
    return true;
  }
}`}</code>
                </pre>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="file-naming">
              <AccordionTrigger className="text-base font-medium">Fájlnév konvenciók</AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc pl-5 space-y-1">
                  <li>PascalCase.tsx komponenseknél</li>
                  <li>camelCase.ts segédfüggvényeknél</li>
                  <li>kebab-case.css stílusfájloknál</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="typescript">
              <AccordionTrigger className="text-base font-medium">TypeScript típusok</AccordionTrigger>
              <AccordionContent>
                <p>Mindig használjunk TypeScript típusdefiníciókat</p>
                <pre className="bg-muted p-2 rounded-md mt-2 overflow-x-auto">
                  <code>{`// Rossz
const fetchData = (url) => {
  // ...
}

// Jó
type ApiResponse<T> = {
  data: T;
  status: number;
}

const fetchData = <T>(url: string): Promise<ApiResponse<T>> => {
  // ...
}`}</code>
                </pre>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="imports">
              <AccordionTrigger className="text-base font-medium">Import struktúra</AccordionTrigger>
              <AccordionContent>
                <p>Az importok javasolt sorrendje:</p>
                <pre className="bg-muted p-2 rounded-md mt-2 overflow-x-auto">
                  <code>{`// 1. Külső lib-ek
import React from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Projekt alapú modulok
import { useTheme } from '@/styles/theme/ThemeProvider';
import { cn } from '@/lib/utils';

// 3. Komponensek
import { Button } from '@/components/ui/button';

// 4. Stílusok, asset-ek
import '@/styles/module.css';`}</code>
                </pre>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </CardContent>
    </Card>
  );
};
