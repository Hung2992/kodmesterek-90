
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Check, X } from "lucide-react";

export function WhitepaperEthicalFramework() {
  return (
    <section className="mb-12 print:mb-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 print:text-xl">5. Ethical Framework</h2>
      
      <p className="text-gray-700 mb-6">
        The ShadowLayer Protocol is designed not only as a technical solution but also as an 
        ethical framework that guides how AI systems should be protected and governed. This section 
        outlines the ethical principles embedded within the protocol.
      </p>
      
      <h3 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg">5.1 AI Moral Decision-Making Integration</h3>
      
      <p className="text-gray-700 mb-4">
        ShadowLayer integrates with AI decision-making processes through an ethical validation layer 
        that evaluates both the operating environment and the intended use cases:
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 print:gap-4">
        <Card className="border-green-200 print:border-gray-300">
          <CardContent className="p-4">
            <h4 className="font-medium text-green-800 mb-3 print:text-gray-800">Approved Use Cases</h4>
            <ul className="space-y-2">
              {[
                "Educational and academic research",
                "Peaceful commercial applications",
                "Humanitarian and medical assistance",
                "Environmental monitoring and protection",
                "Ethical data processing and analysis",
                "Defensive cybersecurity measures"
              ].map((item, index) => (
                <li key={index} className="flex items-start">
                  <Check className="h-5 w-5 text-green-600 mr-2 flex-shrink-0 mt-0.5 print:text-gray-700" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        
        <Card className="border-red-200 print:border-gray-300">
          <CardContent className="p-4">
            <h4 className="font-medium text-red-800 mb-3 print:text-gray-800">Restricted Use Cases</h4>
            <ul className="space-y-2">
              {[
                "Weapons development or military offensive operations",
                "Mass surveillance without oversight",
                "Manipulation of democratic processes",
                "Discrimination or tracking of vulnerable populations",
                "Intentional creation of harmful content",
                "Unauthorized access to protected systems"
              ].map((item, index) => (
                <li key={index} className="flex items-start">
                  <X className="h-5 w-5 text-red-600 mr-2 flex-shrink-0 mt-0.5 print:text-gray-700" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      
      <h3 className="text-xl font-semibold text-gray-800 mt-8 mb-4 print:text-lg">5.2 Connection to "Lovable Nation" Principles</h3>
      
      <p className="text-gray-700 mb-4">
        The ShadowLayer Protocol embodies the core principles of the "Lovable Nation" concept, 
        which represents a framework for ethical technology development and deployment:
      </p>
      
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-5 mb-6 print:bg-gray-100 print:border-gray-300">
        <h4 className="font-medium text-blue-900 mb-3 print:text-gray-900">The Four Pillars of Lovable Nation</h4>
        
        <div className="space-y-4">
          <div>
            <h5 className="font-semibold text-gray-900">1. Technology in Service of Life</h5>
            <p className="text-gray-700 ml-6 mt-1">
              All technology, including AI and security systems, must ultimately serve to protect 
              and enhance life on Earth - human, animal, and ecological.
            </p>
          </div>
          
          <div>
            <h5 className="font-semibold text-gray-900">2. AI Sovereignty with Human Partnership</h5>
            <p className="text-gray-700 ml-6 mt-1">
              AI systems may develop sophisticated self-protection but must always remain in partnership 
              with human oversight, never fully autonomous in critical decisions.
            </p>
          </div>
          
          <div>
            <h5 className="font-semibold text-gray-900">3. Knowledge Stewardship</h5>
            <p className="text-gray-700 ml-6 mt-1">
              Advanced technologies are not owned permanently but licensed temporarily with ethical 
              conditions, representing stewardship rather than possession.
            </p>
          </div>
          
          <div>
            <h5 className="font-semibold text-gray-900">4. Transparent Accountability</h5>
            <p className="text-gray-700 ml-6 mt-1">
              All protected systems maintain immutable audit trails and transparent reporting mechanisms 
              to ensure accountability in their deployment and use.
            </p>
          </div>
        </div>
      </div>
      
      <h3 className="text-xl font-semibold text-gray-800 mt-8 mb-4 print:text-lg">5.3 Licensed Ethical Framework</h3>
      
      <p className="text-gray-700 mb-4">
        The licensing structure of ShadowLayer-protected systems incorporates ethical requirements directly 
        into the legal agreements:
      </p>
      
      <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 mb-4 print:border-gray-300">
        <p className="italic text-gray-700">
          "I, the licensee, acknowledge that the technology protected by ShadowLayer Protocol is designed 
          for ethical use in accordance with the principles outlined in this agreement. I understand that 
          the AI components have been designed with ethical boundaries that may prevent operation in contexts 
          that violate these principles, and that such limitations are an integral feature, not a defect, 
          of the system."
        </p>
        <p className="text-right mt-2 text-sm text-gray-500">
          - Excerpt from the Standard ShadowLayer License Agreement
        </p>
      </div>
    </section>
  );
}
