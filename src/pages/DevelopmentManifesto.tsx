
import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

// Import refactored components
import { DevelopmentManifesto as ManifestoComponent } from '@/components/docs/DevelopmentManifesto';
import { CodingStandards } from '@/components/docs/CodingStandards';
import { DesignPatternGuide } from '@/components/docs/DesignPatternGuide';
import { TestingStrategy } from '@/components/docs/TestingStrategy';
import { GitWorkflow } from '@/components/docs/GitWorkflow';
import { DocumentationStandards } from '@/components/docs/DocumentationStandards';

// PDF Styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    padding: 30,
    fontFamily: 'Helvetica',
  },
  section: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#0d73e7',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 20,
    color: '#0d73e7',
  },
  text: {
    fontSize: 12,
    marginBottom: 8,
  },
});

// Comprehensive PDF Document Component with all sections
const FullManifestoPDF = () => (
  <Document title="Development Manifesto & Coding Standards" author="QBank">
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text style={styles.title}>Development Manifesto & Coding Standards</Text>
        
        <Text style={styles.subtitle}>Development Manifesto</Text>
        <Text style={styles.text}>Küldetés: „Nem csak szoftvert írunk. Rendszert építünk, ami jövőt teremt."</Text>
        <Text style={styles.text}>Alapelveink:</Text>
        <Text style={styles.text}>• Egyszerűség {'>'} Bonyolultság – A legjobb kód az, amit bárki megérthet.</Text>
        <Text style={styles.text}>• Komponensalapú gondolkodás – A UI és a logika újrahasználható, jól izolált elemekből épül fel.</Text>
        <Text style={styles.text}>• Dokumentált logika = hosszú távú siker – Amit nem dokumentálunk, az elveszik.</Text>
        <Text style={styles.text}>• Tesztelés = bizalom – Minden változtatás érték, amit validálni kell.</Text>
        <Text style={styles.text}>• Automatizálás = hatékonyság – Amit lehet, azt CI/CD-ben kezelünk.</Text>
        
        <Text style={styles.subtitle}>Coding Standards</Text>
        <Text style={styles.text}>A QBank fejlesztői csapat által követett kódolási szabványok.</Text>
        
        <Text style={styles.subtitle}>Design Patterns</Text>
        <Text style={styles.text}>Az alkalmazásban használt tervezési minták és architektúrális megközelítések.</Text>
        
        <Text style={styles.subtitle}>Testing Strategy</Text>
        <Text style={styles.text}>Tesztelési gyakorlatok és stratégiák a kódbázis megbízhatóságának biztosításához.</Text>
        
        <Text style={styles.subtitle}>Git Workflow</Text>
        <Text style={styles.text}>Git munkafolyamatok és verziókezelési módszertanok.</Text>
        
        <Text style={styles.subtitle}>Documentation Standards</Text>
        <Text style={styles.text}>Dokumentációs irányelvek és jó gyakorlatok a kódbázis fenntarthatóságának érdekében.</Text>
      </View>
    </Page>
  </Document>
);

/**
 * DevelopmentManifesto - Fejlesztői elveket és kódolási szabványokat bemutató oldal
 */
const DevelopmentManifesto = () => {  
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50">
          <div className="container mx-auto py-6 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-1">Development Manifesto & Coding Standards</h1>
                <p className="text-muted-foreground">Our development philosophy, principles and coding guidelines</p>
              </div>
              
              <PDFDownloadLink 
                document={<FullManifestoPDF />} 
                fileName="development-manifesto-full.pdf"
              >
                {({ loading }) => (
                  <Button className="flex gap-2 items-center" variant="outline">
                    <Download className="h-4 w-4" />
                    {loading ? "Generálás..." : "Teljes dokumentáció letöltése"}
                  </Button>
                )}
              </PDFDownloadLink>
            </div>
            
            <Tabs defaultValue="manifesto">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="manifesto">Manifesto</TabsTrigger>
                <TabsTrigger value="coding">Coding</TabsTrigger>
                <TabsTrigger value="patterns">Design Patterns</TabsTrigger>
                <TabsTrigger value="testing">Testing</TabsTrigger>
                <TabsTrigger value="git">Git Workflow</TabsTrigger>
                <TabsTrigger value="documentation">Documentation</TabsTrigger>
              </TabsList>
              
              <TabsContent value="manifesto" className="mt-6 space-y-6">
                <ManifestoComponent />
              </TabsContent>
              
              <TabsContent value="coding" className="mt-6 space-y-6">
                <CodingStandards />
              </TabsContent>
              
              <TabsContent value="patterns" className="mt-6 space-y-6">
                <DesignPatternGuide />
              </TabsContent>
              
              <TabsContent value="testing" className="mt-6 space-y-6">
                <TestingStrategy />
              </TabsContent>
              
              <TabsContent value="git" className="mt-6 space-y-6">
                <GitWorkflow />
              </TabsContent>
              
              <TabsContent value="documentation" className="mt-6 space-y-6">
                <DocumentationStandards />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DevelopmentManifesto;
