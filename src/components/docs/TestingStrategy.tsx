
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

/**
 * TestingStrategy komponens - A tesztelési stratégiát dokumentáló komponens
 */
export const TestingStrategy = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Testing Strategy</CardTitle>
        <CardDescription>Guidelines and approaches for testing</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-xl font-semibold mb-4">Tesztelési szintek</h3>
          
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold text-lg">
                Unit
              </div>
              <div>
                <h4 className="font-semibold">Unit tesztek</h4>
                <p className="text-muted-foreground">Logikai függvényekre, kisebb egységekre (Jest)</p>
                <p className="text-sm mt-2">Példa:</p>
                <pre className="bg-muted p-2 rounded-md mt-1 overflow-x-auto text-sm">
                  <code>{`test('calculateTotal adds numbers correctly', () => {
  expect(calculateTotal(5, 3)).toBe(8);
  expect(calculateTotal(-1, 1)).toBe(0);
});`}</code>
                </pre>
              </div>
            </div>
            
            <Separator />
            
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-green-100 text-green-600 font-bold text-lg">
                Comp
              </div>
              <div>
                <h4 className="font-semibold">Komponens tesztek</h4>
                <p className="text-muted-foreground">React komponensek működésének ellenőrzése (React Testing Library)</p>
                <p className="text-sm mt-2">Példa:</p>
                <pre className="bg-muted p-2 rounded-md mt-1 overflow-x-auto text-sm">
                  <code>{`test('Button renders with text', () => {
  render(<Button>Click me</Button>);
  expect(screen.getByText(/Click me/i)).toBeInTheDocument();
});`}</code>
                </pre>
              </div>
            </div>
            
            <Separator />
            
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-amber-100 text-amber-600 font-bold text-xs">
                End-to-End
              </div>
              <div>
                <h4 className="font-semibold">End-to-End tesztek</h4>
                <p className="text-muted-foreground">Teljes alkalmazás tesztelése valós használati esetekre (Playwright/Cypress)</p>
                <p className="text-sm mt-2">Példa:</p>
                <pre className="bg-muted p-2 rounded-md mt-1 overflow-x-auto text-sm">
                  <code>{`test('User can login and access dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  await expect(page.locator('h1')).toContainText('Dashboard');
});`}</code>
                </pre>
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-blue-800 font-medium">Célérték</h4>
            <p>Minden core modul legalább 80% test coverage</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
