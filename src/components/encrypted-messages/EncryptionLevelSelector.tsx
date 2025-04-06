
import React from 'react';
import { cn } from '@/lib/utils';

interface EncryptionLevelSelectorProps {
  encryptionLevel: 'high' | 'medium' | 'low';
  setEncryptionLevel: (level: 'high' | 'medium' | 'low') => void;
}

export function EncryptionLevelSelector({ 
  encryptionLevel, 
  setEncryptionLevel 
}: EncryptionLevelSelectorProps) {
  return (
    <div className="mb-2 flex justify-between items-center">
      <div className="text-xs text-muted-foreground">Titkosítási szint:</div>
      <div className="flex gap-2">
        <button 
          onClick={() => setEncryptionLevel('low')}
          className={cn(
            "px-2 py-0.5 rounded text-xs",
            encryptionLevel === 'low' ? "bg-red-600 text-white" : "bg-nexus hover:bg-nexus/80"
          )}
        >
          Alacsony
        </button>
        <button 
          onClick={() => setEncryptionLevel('medium')}
          className={cn(
            "px-2 py-0.5 rounded text-xs",
            encryptionLevel === 'medium' ? "bg-yellow-600 text-white" : "bg-nexus hover:bg-nexus/80"
          )}
        >
          Közepes
        </button>
        <button 
          onClick={() => setEncryptionLevel('high')}
          className={cn(
            "px-2 py-0.5 rounded text-xs",
            encryptionLevel === 'high' ? "bg-green-600 text-white" : "bg-nexus hover:bg-nexus/80"
          )}
        >
          Magas
        </button>
      </div>
    </div>
  );
}
