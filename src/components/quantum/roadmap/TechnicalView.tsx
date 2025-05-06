
import React from 'react';
import { useRoadmap } from './RoadmapContext';
import { Badge } from "@/components/ui/badge";
import { StepItem } from './StepItem';

export function TechnicalView() {
  const { filter, setFilter } = useRoadmap();
  
  // A 20 lépéses fejlesztési terv fázisokra bontva
  const phases = {
    product: [
      { 
        number: 1, 
        title: "Funkciók priorizálása", 
        description: "Elsődleges modulok kiválasztása: QuantumBank, tokenizált tranzakció, előfizetés", 
        timing: "2023 Q4", 
        color: "blue", 
        phase: "phase1" 
      },
      { 
        number: 2, 
        title: "Célcsoport meghatározása", 
        description: "MVP célközönség: befektetői bemutató, pilot ügyfelek, sandbox demó", 
        timing: "2023 Q4", 
        color: "blue", 
        phase: "phase1" 
      }
    ],
    tech: [
      { 
        number: 3, 
        title: "Backend tech stack", 
        description: "Node.js, Python vagy Go kiválasztása a smart contract API-khoz", 
        timing: "2024 Q1", 
        color: "green", 
        phase: "phase1" 
      },
      { 
        number: 4, 
        title: "Frontend framework", 
        description: "React, Next.js vagy Vue.js implementáció", 
        timing: "2024 Q1", 
        color: "green", 
        phase: "phase1" 
      },
      { 
        number: 5, 
        title: "Blockchain választás", 
        description: "Ethereum testnet (Sepolia/Goerli), Polygon vagy BNB hálózat", 
        timing: "2024 Q1", 
        color: "green", 
        phase: "phase1" 
      }
    ],
    architecture: [
      { 
        number: 6, 
        title: "Adatbázisstruktúra", 
        description: "Felhasználók, előfizetések, tranzakciók, tokenek és jogi modul", 
        timing: "2024 Q1", 
        color: "purple", 
        phase: "phase1" 
      },
      { 
        number: 7, 
        title: "API specifikáció", 
        description: "REST vagy GraphQL interfészek az egyes szolgáltatásokhoz", 
        timing: "2024 Q1", 
        color: "purple", 
        phase: "phase1" 
      },
      { 
        number: 8, 
        title: "Smart contract tervek", 
        description: "Okosszerződések a tokenekhez és audit logokhoz", 
        timing: "2024 Q1", 
        color: "purple", 
        phase: "phase1" 
      }
    ],
    modules: [
      { 
        number: 9, 
        title: "Regisztráció és bejelentkezés", 
        description: "Kétfaktoros, emailes vagy wallet-alapú autentikáció", 
        timing: "2024 Q2", 
        color: "amber", 
        phase: "phase2" 
      },
      { 
        number: 10, 
        title: "Token tranzakció kezelő", 
        description: "Alapértelmezett smart contract frontendről triggerelve", 
        timing: "2024 Q2", 
        color: "amber", 
        phase: "phase2" 
      },
      { 
        number: 11, 
        title: "SaaS előfizetés modul", 
        description: "Csomagválasztás és díjcsomag aktiválás funkcionalitás", 
        timing: "2024 Q2", 
        color: "amber", 
        phase: "phase2" 
      },
      { 
        number: 12, 
        title: "Admin dashboard", 
        description: "Statisztikák: ügyfélszám, bevételek, lemorzsolódás", 
        timing: "2024 Q2", 
        color: "amber", 
        phase: "phase2" 
      },
      { 
        number: 13, 
        title: "Audit szolgáltatás demo", 
        description: "Feltöltött fájl elemzése és titkosított tárolása", 
        timing: "2024 Q2", 
        color: "amber", 
        phase: "phase2" 
      }
    ],
    security: [
      { 
        number: 14, 
        title: "Jogosultságkezelés", 
        description: "Admin / ügyfél / partner jogosultsági szintek", 
        timing: "2024 Q3", 
        color: "red", 
        phase: "phase2" 
      },
      { 
        number: 15, 
        title: "Alapvető titkosítási réteg", 
        description: "RSA vagy quantum-resistant hash a fájlokra", 
        timing: "2024 Q3", 
        color: "red", 
        phase: "phase2" 
      }
    ],
    visualization: [
      { 
        number: 16, 
        title: "Előfizetői grafikonok", 
        description: "Chart.js vagy Recharts integráció", 
        timing: "2024 Q3", 
        color: "blue", 
        phase: "phase2" 
      },
      { 
        number: 17, 
        title: "Tokenkereskedelem vizualizáció", 
        description: "Árfolyamok, volumen és aktivitás megjelenítése", 
        timing: "2024 Q3", 
        color: "blue", 
        phase: "phase2" 
      }
    ],
    deployment: [
      { 
        number: 18, 
        title: "Tesztkörnyezet", 
        description: "Lokális + staging server (Vercel, Heroku, AWS)", 
        timing: "2024 Q4", 
        color: "green", 
        phase: "phase3" 
      },
      { 
        number: 19, 
        title: "Alfa-tesztelők kiválasztása", 
        description: "3–5 megbízható ember, akik visszajelzést adnak", 
        timing: "2024 Q4", 
        color: "green", 
        phase: "phase3" 
      },
      { 
        number: 20, 
        title: "Demo bemutató", 
        description: "Pitch deck + live demo integráció", 
        timing: "2025 Q1", 
        color: "green", 
        phase: "phase3" 
      }
    ]
  };

  // Összes lépés egy lapos listában a szűréshez
  const allSteps = [
    ...phases.product, 
    ...phases.tech, 
    ...phases.architecture, 
    ...phases.modules, 
    ...phases.security, 
    ...phases.visualization, 
    ...phases.deployment
  ];
  
  // Szűrt lépések a kiválasztott fázis alapján
  const filteredSteps = filter === 'all' 
    ? allSteps 
    : allSteps.filter(step => step.phase === filter);
  
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6">
        <Badge 
          className={`cursor-pointer ${filter === 'all' ? 'bg-blue-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('all')}
        >
          All Phases
        </Badge>
        <Badge 
          className={`cursor-pointer ${filter === 'phase1' ? 'bg-green-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('phase1')}
        >
          2023 Q4 - 2024 Q1
        </Badge>
        <Badge 
          className={`cursor-pointer ${filter === 'phase2' ? 'bg-purple-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('phase2')}
        >
          2024 Q2 - 2024 Q3
        </Badge>
        <Badge 
          className={`cursor-pointer ${filter === 'phase3' ? 'bg-amber-600' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
          onClick={() => setFilter('phase3')}
        >
          2024 Q4 - 2025 Q1
        </Badge>
      </div>

      {/* Szakaszok megjelenítése */}
      <div className="space-y-6">
        {/* Termékstratégia */}
        {(filter === 'all' || filter === 'phase1') && phases.product.some(step => filter === 'all' || step.phase === filter) && (
          <div>
            <h3 className="text-lg font-semibold mb-3">1. Termékstratégia és MVP célok</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {phases.product
                .filter(step => filter === 'all' || step.phase === filter)
                .map(step => (
                  <StepItem
                    key={step.number}
                    number={step.number}
                    title={step.title}
                    description={step.description}
                    timing={step.timing}
                    color={step.color}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Alaptechnológia */}
        {(filter === 'all' || filter === 'phase1') && phases.tech.some(step => filter === 'all' || step.phase === filter) && (
          <div>
            <h3 className="text-lg font-semibold mb-3">2. Alaptechnológia kiválasztása</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {phases.tech
                .filter(step => filter === 'all' || step.phase === filter)
                .map(step => (
                  <StepItem
                    key={step.number}
                    number={step.number}
                    title={step.title}
                    description={step.description}
                    timing={step.timing}
                    color={step.color}
                  />
                ))}
            </div>
          </div>
        )}
        
        {/* Architektúra */}
        {(filter === 'all' || filter === 'phase1') && phases.architecture.some(step => filter === 'all' || step.phase === filter) && (
          <div>
            <h3 className="text-lg font-semibold mb-3">3. Architektúra és adatmodell</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {phases.architecture
                .filter(step => filter === 'all' || step.phase === filter)
                .map(step => (
                  <StepItem
                    key={step.number}
                    number={step.number}
                    title={step.title}
                    description={step.description}
                    timing={step.timing}
                    color={step.color}
                  />
                ))}
            </div>
          </div>
        )}
        
        {/* Moduláris komponensek */}
        {(filter === 'all' || filter === 'phase2') && phases.modules.some(step => filter === 'all' || step.phase === filter) && (
          <div>
            <h3 className="text-lg font-semibold mb-3">4. Moduláris MVP komponensek</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {phases.modules
                .filter(step => filter === 'all' || step.phase === filter)
                .map(step => (
                  <StepItem
                    key={step.number}
                    number={step.number}
                    title={step.title}
                    description={step.description}
                    timing={step.timing}
                    color={step.color}
                  />
                ))}
            </div>
          </div>
        )}
        
        {/* Biztonság */}
        {(filter === 'all' || filter === 'phase2') && phases.security.some(step => filter === 'all' || step.phase === filter) && (
          <div>
            <h3 className="text-lg font-semibold mb-3">5. Biztonság és compliance</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {phases.security
                .filter(step => filter === 'all' || step.phase === filter)
                .map(step => (
                  <StepItem
                    key={step.number}
                    number={step.number}
                    title={step.title}
                    description={step.description}
                    timing={step.timing}
                    color={step.color}
                  />
                ))}
            </div>
          </div>
        )}
        
        {/* Vizualizáció */}
        {(filter === 'all' || filter === 'phase2') && phases.visualization.some(step => filter === 'all' || step.phase === filter) && (
          <div>
            <h3 className="text-lg font-semibold mb-3">6. Megjelenítés és vizualizáció</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {phases.visualization
                .filter(step => filter === 'all' || step.phase === filter)
                .map(step => (
                  <StepItem
                    key={step.number}
                    number={step.number}
                    title={step.title}
                    description={step.description}
                    timing={step.timing}
                    color={step.color}
                  />
                ))}
            </div>
          </div>
        )}
        
        {/* Tesztelés */}
        {(filter === 'all' || filter === 'phase3') && phases.deployment.some(step => filter === 'all' || step.phase === filter) && (
          <div>
            <h3 className="text-lg font-semibold mb-3">7. Tesztelés és telepítés</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {phases.deployment
                .filter(step => filter === 'all' || step.phase === filter)
                .map(step => (
                  <StepItem
                    key={step.number}
                    number={step.number}
                    title={step.title}
                    description={step.description}
                    timing={step.timing}
                    color={step.color}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
