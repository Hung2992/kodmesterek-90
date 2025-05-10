
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * DesignPatternGuide komponens - A komponensekhez és design pattern-ekhez kapcsolódó alapelveket dokumentáló komponens
 */
export const DesignPatternGuide = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Design Pattern Guide</CardTitle>
        <CardDescription>Component architecture and best practices</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-4">Komponens alapelvek</h3>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
              <h4 className="font-semibold text-blue-700">Single Responsibility Principle</h4>
              <p className="text-blue-600">Minden komponens egyetlen felelősséggel rendelkezzen</p>
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <h4 className="font-semibold">Komponensek típusai:</h4>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                  <h5 className="font-medium text-green-700">UI-komponens</h5>
                  <p className="text-green-600 text-sm">Tisztán megjelenítési feladatok (Button, Card, Input)</p>
                  <pre className="bg-white p-2 rounded-md mt-2 text-xs overflow-x-auto">
                    <code>{`// Button.tsx
const Button = ({ children, variant }) => (
  <button className={cn(variants[variant])}>
    {children}
  </button>
);`}</code>
                  </pre>
                </div>
                
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                  <h5 className="font-medium text-purple-700">Konténer-komponens</h5>
                  <p className="text-purple-600 text-sm">Állapotot és logikát kezelő (UserProfileContainer)</p>
                  <pre className="bg-white p-2 rounded-md mt-2 text-xs overflow-x-auto">
                    <code>{`// UserProfileContainer.tsx
const UserProfileContainer = () => {
  const [userData, setUserData] = useState({});
  
  useEffect(() => {
    fetchUserData().then(setUserData);
  }, []);
  
  return <UserProfile data={userData} />;
};`}</code>
                  </pre>
                </div>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <h4 className="font-semibold">Props dokumentálása</h4>
              <p>Props-ok mindig típusosak, JSDoc-kal ellátva</p>
              <pre className="bg-muted p-2 rounded-md mt-2 overflow-x-auto">
                <code>{`/**
 * Adatok megjelenítésére szolgáló kártya komponens
 *
 * @param title - A kártya címe
 * @param description - Opcionális leírás
 * @param children - A kártya tartalma
 * @param variant - Megjelenési stílus
 */
type DataCardProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  variant?: 'default' | 'compact' | 'expanded';
};`}</code>
              </pre>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
