
import React, { useState } from 'react';
import { quantumSkillCategories } from "@/data/quantum-expertise-data";
import { SkillCategoryComponent } from "./SkillCategory";
import { SecurityMonitor } from '../quantum/SecurityMonitor';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, Cpu } from "lucide-react";

export function QuantumTab() {
  const [activeTab, setActiveTab] = useState<'skills' | 'security'>('skills');
  
  return (
    <div className="p-4">
      <Tabs 
        value={activeTab} 
        onValueChange={(value) => setActiveTab(value as 'skills' | 'security')}
        className="w-full"
      >
        <TabsList className="grid grid-cols-2 mb-4">
          <TabsTrigger value="skills" className="flex items-center gap-1">
            <Cpu className="h-3.5 w-3.5" />
            Szakértelem
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-1">
            <Shield className="h-3.5 w-3.5" />
            Biztonság
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="skills" className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quantumSkillCategories.map((category) => (
              <SkillCategoryComponent key={category.id} category={category} />
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="security" className="mt-0">
          <SecurityMonitor />
        </TabsContent>
      </Tabs>
    </div>
  );
}
