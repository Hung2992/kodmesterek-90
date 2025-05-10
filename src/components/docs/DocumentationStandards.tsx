
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * DocumentationStandards komponens - A dokumentációs irányelveket bemutató komponens
 */
export const DocumentationStandards = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Documentation Standards</CardTitle>
        <CardDescription>Guidelines for code and project documentation</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-4">Stílus és struktúra</h3>
          
          <div className="space-y-5">
            <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
              <h4 className="font-semibold text-amber-800">JSDoc minden publikus komponenshez</h4>
              <pre className="bg-white p-2 rounded-md mt-2 overflow-x-auto text-sm">
                <code>{`/**
 * DataTable komponens - Adatmegjelenítésre szolgáló táblázat
 *
 * @param data - A megjelenítendő adattömb
 * @param columns - Az oszlopdefiníciók tömbje
 * @param pagination - Lapozás beállításai
 */`}</code>
              </pre>
            </div>
            
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <h4 className="font-semibold text-blue-800">README minden új könyvtárhoz</h4>
              <div className="bg-white p-2 rounded-md mt-2 text-sm">
                <p><strong>Minimum tartalmi elemek:</strong></p>
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>A könyvtár célja, feladata</li>
                  <li>Főbb komponensek/funkciók listája</li>
                  <li>Használati példák</li>
                  <li>Kapcsolatok más modulokkal</li>
                </ul>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4 border border-green-100">
              <h4 className="font-semibold text-green-800">Dokumentációs oldalak</h4>
              <div className="bg-white p-2 rounded-md mt-2 text-sm">
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>StyleGuide</strong> - Vizuális tervezési rendszer</li>
                  <li><strong>Development Manifesto</strong> - Fejlesztési alapelvek</li>
                  <li><strong>API Documentation</strong> - API és hook dokumentáció</li>
                </ul>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h4 className="font-semibold mb-2">Inline megjegyzések:</h4>
              <pre className="bg-muted p-2 rounded-md overflow-x-auto text-sm">
                <code>{`// TODO: Ez még implementációra vár
// FIXME: Ezt javítani kell a következő verzióban
// REVIEW: Kód felülvizsgálatra jelölt rész
// HACK: Ideiglenes megoldás, tisztább implementáció szükséges`}</code>
              </pre>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
