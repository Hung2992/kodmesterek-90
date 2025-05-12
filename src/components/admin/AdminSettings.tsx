
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormField, FormItem, FormLabel, FormControl, FormDescription } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Save, RefreshCw, Shield, Bell, MailCheck } from 'lucide-react';

export function AdminSettings() {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="general">Általános</TabsTrigger>
          <TabsTrigger value="security">Biztonság</TabsTrigger>
          <TabsTrigger value="notifications">Értesítések</TabsTrigger>
          <TabsTrigger value="integration">Integrációk</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Általános beállítások</CardTitle>
              <CardDescription>Kezelje a rendszer alapvető beállításait</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Céginformációk</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Cégnév</label>
                    <input 
                      type="text" 
                      defaultValue="Quantum AI Solutions Kft."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Adószám</label>
                    <input 
                      type="text" 
                      defaultValue="12345678-2-42"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email cím</label>
                    <input 
                      type="email" 
                      defaultValue="info@quantumai-solutions.hu"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Telefonszám</label>
                    <input 
                      type="tel" 
                      defaultValue="+36 1 234 5678"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Rendszerbeállítások</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Alapértelmezett pénznem</label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      defaultValue="HUF"
                    >
                      <option value="HUF">Magyar Forint (HUF)</option>
                      <option value="EUR">Euro (EUR)</option>
                      <option value="USD">USA Dollár (USD)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Dátumformátum</label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      defaultValue="YYYY-MM-DD"
                    >
                      <option value="YYYY-MM-DD">ÉÉÉÉ-HH-NN</option>
                      <option value="DD-MM-YYYY">NN-HH-ÉÉÉÉ</option>
                      <option value="MM-DD-YYYY">HH-NN-ÉÉÉÉ</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Időzóna</label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      defaultValue="Europe/Budapest"
                    >
                      <option value="Europe/Budapest">Budapest (GMT+1)</option>
                      <option value="Europe/London">London (GMT+0)</option>
                      <option value="America/New_York">New York (GMT-5)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nyelv</label>
                    <select 
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      defaultValue="hu"
                    >
                      <option value="hu">Magyar</option>
                      <option value="en">Angol</option>
                      <option value="de">Német</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button variant="outline" className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                Alaphelyzetbe
              </Button>
              <Button className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Mentés
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <CardTitle>Biztonsági beállítások</CardTitle>
              </div>
              <CardDescription>Kezelje a rendszer biztonsági beállításait</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Hitelesítés</h3>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Kétlépcsős hitelesítés</p>
                      <p className="text-sm text-muted-foreground">
                        További biztonság az e-mail vagy SMS-kódokkal
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Jelszóváltoztatás kötelező</p>
                      <p className="text-sm text-muted-foreground">
                        A jelszavak megújítása 90 naponként
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">IP-cím korlátozás</p>
                      <p className="text-sm text-muted-foreground">
                        Hozzáférés korlátozása meghatározott IP-címekre
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Adatvédelem</h3>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Személyes adatok titkosítása</p>
                      <p className="text-sm text-muted-foreground">
                        AES-256 titkosítás az érzékeny adatoknak
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Automatikus kiléptetés</p>
                      <p className="text-sm text-muted-foreground">
                        Inaktivitás után automatikus kijelentkeztetés
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Mentés
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="notifications" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-blue-600" />
                <CardTitle>Értesítési beállítások</CardTitle>
              </div>
              <CardDescription>Határozza meg, hogy mikor és hogyan kapjon értesítéseket</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Email értesítések</h3>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Napi jelentés</p>
                      <p className="text-sm text-muted-foreground">
                        Összesítő az előző nap tranzakcióiról
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Szerződés lejárati értesítés</p>
                      <p className="text-sm text-muted-foreground">
                        Figyelmeztetés a közelgő lejáratokról
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Új felhasználói értesítés</p>
                      <p className="text-sm text-muted-foreground">
                        Értesítés új felhasználó regisztrációjáról
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Rendszer értesítések</h3>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Pénzügyi figyelmeztetések</p>
                      <p className="text-sm text-muted-foreground">
                        Értesítések nagy összegű tranzakciókról
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Biztonsági figyelmeztetések</p>
                      <p className="text-sm text-muted-foreground">
                        Belépési kísérletek és biztonsági események
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button variant="outline" className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                Alaphelyzetbe
              </Button>
              <Button className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Mentés
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="integration" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MailCheck className="h-5 w-5 text-blue-600" />
                <CardTitle>Integrációs beállítások</CardTitle>
              </div>
              <CardDescription>Külső szolgáltatások és API-k integrálása</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Fizetési rendszerek</h3>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-10 w-10 bg-blue-100 rounded-md flex items-center justify-center">
                        <span className="font-bold text-blue-600">P</span>
                      </div>
                      <div>
                        <p className="font-medium">PayPal</p>
                        <p className="text-sm text-muted-foreground">
                          Online fizetési rendszer
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Csatlakoztatás</Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-10 w-10 bg-violet-100 rounded-md flex items-center justify-center">
                        <span className="font-bold text-violet-600">S</span>
                      </div>
                      <div>
                        <p className="font-medium">Stripe</p>
                        <p className="text-sm text-muted-foreground">
                          Bankkártyás fizetések
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Csatlakoztatás</Button>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Dokumentumkezelés</h3>
                <div className="grid gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-10 w-10 bg-blue-100 rounded-md flex items-center justify-center">
                        <span className="font-bold text-blue-600">GD</span>
                      </div>
                      <div>
                        <p className="font-medium">Google Drive</p>
                        <p className="text-sm text-muted-foreground">
                          Felhőalapú fájltárolás
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Csatlakoztatás</Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-10 w-10 bg-sky-100 rounded-md flex items-center justify-center">
                        <span className="font-bold text-sky-600">DB</span>
                      </div>
                      <div>
                        <p className="font-medium">Dropbox</p>
                        <p className="text-sm text-muted-foreground">
                          Felhőalapú fájltárolás és megosztás
                        </p>
                      </div>
                    </div>
                    <Button variant="outline">Csatlakoztatás</Button>
                  </div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">API kulcsok</h3>
                <div className="grid gap-4">
                  <div>
                    <p className="font-medium mb-1">Nyilvános API kulcs</p>
                    <div className="flex">
                      <input 
                        type="text" 
                        readOnly
                        value="pk_test_TYgZgUviNOZ7s58HhJerakLm"
                        className="w-full px-3 py-2 border border-gray-300 rounded-l-md bg-gray-50"
                      />
                      <Button variant="outline" className="rounded-l-none">
                        Másolás
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <p className="font-medium mb-1">Titkos API kulcs</p>
                    <div className="flex">
                      <input 
                        type="password" 
                        readOnly
                        value="sk_test_4eC39HqLyjWDarjtT1zdp7dc"
                        className="w-full px-3 py-2 border border-gray-300 rounded-l-md bg-gray-50"
                      />
                      <Button variant="outline" className="rounded-l-none">
                        Másolás
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Soha ne ossza meg senkivel a titkos API kulcsot!
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end space-x-2">
              <Button className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                Mentés
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
