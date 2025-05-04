
import React from 'react';
import { QuantumEraSection } from './futureVision/QuantumEraSection';
import { TokenizedFinancialSection } from './futureVision/TokenizedFinancialSection';
import { BlockchainFrameworkSection } from './futureVision/BlockchainFrameworkSection';
import { GrowthSection } from './futureVision/GrowthSection';
import { DecentralizedAISection } from './futureVision/DecentralizedAISection';
import { GlobalExpansionSection } from './futureVision/GlobalExpansionSection';
import { DigitalSovereigntySection } from './futureVision/DigitalSovereigntySection';
import { FutureTechConceptsSection } from './futureVision/FutureTechConceptsSection';
import { JoinBanner } from './futureVision/JoinBanner';

export function WhitepaperFutureVision() {
  return (
    <section className="mb-12 print:mb-8">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 print:text-xl">6. Future Vision</h2>
      
      <p className="text-gray-700 mb-6">
        The ShadowLayer Protocol is designed to evolve with emerging technologies and threats. 
        This section outlines our roadmap for future development and expansion.
      </p>
      
      <QuantumEraSection />
      <TokenizedFinancialSection />
      <BlockchainFrameworkSection />
      <GrowthSection />
      <DecentralizedAISection />
      <GlobalExpansionSection />
      <DigitalSovereigntySection />
      <FutureTechConceptsSection />
      <JoinBanner />
    </section>
  );
}
