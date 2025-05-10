
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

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
    marginBottom: 20,
    color: '#0d73e7',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 15,
    color: '#0d73e7',
  },
  mission: {
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 10,
  },
  text: {
    fontSize: 12,
    marginBottom: 8,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  principleTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 5,
  },
  principleDescription: {
    fontSize: 12,
    flexWrap: 'wrap',
    flex: 1,
  }
});

// PDF Document Component
const ManifestoPDF = () => (
  <Document title="Development Manifesto" author="QBank">
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text style={styles.title}>Development Manifesto</Text>
        <Text style={styles.subtitle}>Küldetés:</Text>
        <Text style={styles.mission}>„Nem csak szoftvert írunk. Rendszert építünk, ami jövőt teremt."</Text>
        
        <Text style={styles.subtitle}>Alapelveink</Text>
        
        <View style={styles.listItem}>
          <Text style={styles.principleTitle}>Egyszerűség {'>'} Bonyolultság –</Text>
          <Text style={styles.principleDescription}>A legjobb kód az, amit bárki megérthet.</Text>
        </View>
        
        <View style={styles.listItem}>
          <Text style={styles.principleTitle}>Komponensalapú gondolkodás –</Text>
          <Text style={styles.principleDescription}>A UI és a logika újrahasználható, jól izolált elemekből épül fel.</Text>
        </View>
        
        <View style={styles.listItem}>
          <Text style={styles.principleTitle}>Dokumentált logika = hosszú távú siker –</Text>
          <Text style={styles.principleDescription}>Amit nem dokumentálunk, az elveszik.</Text>
        </View>
        
        <View style={styles.listItem}>
          <Text style={styles.principleTitle}>Tesztelés = bizalom –</Text>
          <Text style={styles.principleDescription}>Minden változtatás érték, amit validálni kell.</Text>
        </View>
        
        <View style={styles.listItem}>
          <Text style={styles.principleTitle}>Automatizálás = hatékonyság –</Text>
          <Text style={styles.principleDescription}>Amit lehet, azt CI/CD-ben kezelünk.</Text>
        </View>
      </View>
    </Page>
  </Document>
);

/**
 * DevelopmentManifesto komponens - A fejlesztési küldetést és alapelveket dokumentáló komponens
 */
export const DevelopmentManifesto = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Development Manifesto</CardTitle>
        <CardDescription>Our development philosophy and core principles</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="mb-4">
          <h3 className="text-xl font-semibold text-primary mb-2">Küldetés:</h3>
          <p className="text-lg italic">„Nem csak szoftvert írunk. Rendszert építünk, ami jövőt teremt."</p>
        </div>
        
        <Separator />
        
        <div>
          <h3 className="text-xl font-semibold mb-4">Alapelveink</h3>
          <ul className="space-y-3">
            <li className="flex gap-2">
              <span className="font-semibold">Egyszerűség &gt; Bonyolultság</span> – 
              <span className="text-muted-foreground">A legjobb kód az, amit bárki megérthet.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Komponensalapú gondolkodás</span> – 
              <span className="text-muted-foreground">A UI és a logika újrahasználható, jól izolált elemekből épül fel.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Dokumentált logika = hosszú távú siker</span> – 
              <span className="text-muted-foreground">Amit nem dokumentálunk, az elveszik.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Tesztelés = bizalom</span> – 
              <span className="text-muted-foreground">Minden változtatás érték, amit validálni kell.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-semibold">Automatizálás = hatékonyság</span> – 
              <span className="text-muted-foreground">Amit lehet, azt CI/CD-ben kezelünk.</span>
            </li>
          </ul>
        </div>
      </CardContent>
      <CardFooter>
        <PDFDownloadLink 
          document={<ManifestoPDF />} 
          fileName="development-manifesto.pdf"
          className="w-full"
        >
          {({ loading }) => (
            <Button className="flex gap-2 items-center w-auto ml-auto" variant="outline">
              <Download className="h-4 w-4" />
              {loading ? "Generálás..." : "Letöltés PDF-ként"}
            </Button>
          )}
        </PDFDownloadLink>
      </CardFooter>
    </Card>
  );
};
