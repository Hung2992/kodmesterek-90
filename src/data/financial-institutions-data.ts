export interface FinancialInstitution {
  id: string;
  name: string;
  founded: number;
  country: string;
  type: 'legacy' | 'modern' | 'asian-giant' | 'fintech';
  assets?: string;
  specialty: string;
  quantumIntegration: {
    status: 'active' | 'pilot' | 'planned' | 'inactive';
    modules: string[];
    securityLevel: 'quantum-resistant' | 'standard' | 'legacy';
  };
}

export const financialInstitutions: FinancialInstitution[] = [
  // Legacy Institutions (1400-1900)
  {
    id: 'monte-paschi',
    name: 'Banca Monte dei Paschi di Siena',
    founded: 1472,
    country: 'Italy',
    type: 'legacy',
    assets: '€140B',
    specialty: 'Oldest operating bank globally',
    quantumIntegration: {
      status: 'pilot',
      modules: ['Risk Analysis', 'Fraud Detection'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'berenberg',
    name: 'Berenberg Bank',
    founded: 1590,
    country: 'Germany',
    type: 'legacy',
    specialty: 'Private banking, family-owned',
    quantumIntegration: {
      status: 'planned',
      modules: ['Portfolio Optimization'],
      securityLevel: 'standard'
    }
  },
  {
    id: 'barclays',
    name: 'Barclays',
    founded: 1690,
    country: 'United Kingdom',
    type: 'legacy',
    assets: '£1.5T',
    specialty: 'Global investment banking',
    quantumIntegration: {
      status: 'active',
      modules: ['Risk Analysis', 'Portfolio Optimization', 'Predictive Analytics'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'citi',
    name: 'Citigroup',
    founded: 1812,
    country: 'USA',
    type: 'legacy',
    assets: '$2.4T',
    specialty: 'Global banking & financial services',
    quantumIntegration: {
      status: 'active',
      modules: ['Risk Analysis', 'Fraud Detection', 'Regulatory Compliance'],
      securityLevel: 'quantum-resistant'
    }
  },
  
  // Modern Global Banks (1900-2000)
  {
    id: 'jpmorgan',
    name: 'JPMorgan Chase',
    founded: 1871,
    country: 'USA',
    type: 'modern',
    assets: '$3.7T',
    specialty: 'Largest US bank by assets',
    quantumIntegration: {
      status: 'active',
      modules: ['Portfolio Optimization', 'Risk Analysis', 'Predictive Analytics', 'Fraud Detection'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'hsbc',
    name: 'HSBC',
    founded: 1865,
    country: 'UK / Hong Kong',
    type: 'modern',
    assets: '$3.0T',
    specialty: 'Global banking, Asia focus',
    quantumIntegration: {
      status: 'active',
      modules: ['Cross-Border Payments', 'Risk Analysis', 'Regulatory Compliance'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'bofa',
    name: 'Bank of America',
    founded: 1904,
    country: 'USA',
    type: 'modern',
    assets: '$3.1T',
    specialty: 'Retail & investment banking',
    quantumIntegration: {
      status: 'active',
      modules: ['Risk Analysis', 'Portfolio Optimization', 'Fraud Detection'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'wells-fargo',
    name: 'Wells Fargo',
    founded: 1852,
    country: 'USA',
    type: 'modern',
    assets: '$1.9T',
    specialty: 'Retail banking leader',
    quantumIntegration: {
      status: 'pilot',
      modules: ['Fraud Detection', 'Risk Analysis'],
      securityLevel: 'standard'
    }
  },
  {
    id: 'ubs',
    name: 'UBS',
    founded: 1862,
    country: 'Switzerland',
    type: 'modern',
    specialty: 'Wealth management & private banking',
    quantumIntegration: {
      status: 'active',
      modules: ['Portfolio Optimization', 'Wealth Analytics'],
      securityLevel: 'quantum-resistant'
    }
  },
  
  // Asian Financial Giants (2000+)
  {
    id: 'icbc',
    name: 'Industrial and Commercial Bank of China (ICBC)',
    founded: 1984,
    country: 'China',
    type: 'asian-giant',
    assets: '$6.3T',
    specialty: 'Largest bank globally by assets',
    quantumIntegration: {
      status: 'active',
      modules: ['All Modules', 'CBDC Integration'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'ccb',
    name: 'China Construction Bank',
    founded: 1954,
    country: 'China',
    type: 'asian-giant',
    assets: '$5.0T',
    specialty: 'Infrastructure & construction finance',
    quantumIntegration: {
      status: 'active',
      modules: ['Risk Analysis', 'Project Financing Analytics'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'abc',
    name: 'Agricultural Bank of China',
    founded: 1951,
    country: 'China',
    type: 'asian-giant',
    assets: '$4.9T',
    specialty: 'Rural & agricultural banking',
    quantumIntegration: {
      status: 'pilot',
      modules: ['Risk Analysis', 'Commodity Trading'],
      securityLevel: 'standard'
    }
  },
  {
    id: 'mufg',
    name: 'Mitsubishi UFJ Financial Group',
    founded: 1880,
    country: 'Japan',
    type: 'asian-giant',
    assets: '$3.1T',
    specialty: 'Largest Japanese financial group',
    quantumIntegration: {
      status: 'active',
      modules: ['Portfolio Optimization', 'Risk Analysis'],
      securityLevel: 'quantum-resistant'
    }
  },
  
  // Fintech Revolution (2005-2020)
  {
    id: 'klarna',
    name: 'Klarna',
    founded: 2005,
    country: 'Sweden',
    type: 'fintech',
    specialty: 'Buy Now Pay Later (BNPL) leader',
    quantumIntegration: {
      status: 'active',
      modules: ['Fraud Detection', 'Credit Scoring'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'stripe',
    name: 'Stripe',
    founded: 2010,
    country: 'USA',
    type: 'fintech',
    specialty: 'Payment infrastructure for internet',
    quantumIntegration: {
      status: 'active',
      modules: ['Fraud Detection', 'Real-time Analytics', 'Regulatory Compliance'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'chime',
    name: 'Chime',
    founded: 2013,
    country: 'USA',
    type: 'fintech',
    specialty: 'Digital banking for millennials',
    quantumIntegration: {
      status: 'pilot',
      modules: ['Fraud Detection', 'Personalized Finance'],
      securityLevel: 'standard'
    }
  },
  {
    id: 'n26',
    name: 'N26',
    founded: 2013,
    country: 'Germany',
    type: 'fintech',
    specialty: 'Mobile-first digital bank',
    quantumIntegration: {
      status: 'active',
      modules: ['Real-time Payments', 'Fraud Detection'],
      securityLevel: 'quantum-resistant'
    }
  },
  {
    id: 'revolut',
    name: 'Revolut',
    founded: 2015,
    country: 'United Kingdom',
    type: 'fintech',
    specialty: 'Multi-currency digital banking',
    quantumIntegration: {
      status: 'active',
      modules: ['FX Optimization', 'Fraud Detection', 'Crypto Integration'],
      securityLevel: 'quantum-resistant'
    }
  }
];

export const quantumModules = [
  {
    id: 'portfolio-optimization',
    name: 'Portfolio Optimization',
    description: 'Quantum annealing algorithms for optimal asset allocation',
    icon: 'TrendingUp'
  },
  {
    id: 'risk-analysis',
    name: 'Risk Analysis',
    description: 'Real-time quantum risk scoring and stress testing',
    icon: 'Shield'
  },
  {
    id: 'fraud-detection',
    name: 'Fraud Detection',
    description: 'ML + quantum hybrid for anomaly detection',
    icon: 'AlertTriangle'
  },
  {
    id: 'predictive-analytics',
    name: 'Predictive Analytics',
    description: 'Market forecasting using quantum machine learning',
    icon: 'Activity'
  },
  {
    id: 'regulatory-compliance',
    name: 'Regulatory Compliance',
    description: 'Automated AML/KYC verification and reporting',
    icon: 'FileCheck'
  },
  {
    id: 'cross-border-payments',
    name: 'Cross-Border Payments',
    description: 'Optimized FX routing and settlement',
    icon: 'Globe'
  }
];

export const institutionsByType = {
  legacy: financialInstitutions.filter(i => i.type === 'legacy'),
  modern: financialInstitutions.filter(i => i.type === 'modern'),
  asianGiant: financialInstitutions.filter(i => i.type === 'asian-giant'),
  fintech: financialInstitutions.filter(i => i.type === 'fintech')
};
