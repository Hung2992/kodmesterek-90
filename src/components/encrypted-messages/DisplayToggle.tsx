
import React from 'react';
import { Eye } from 'lucide-react';

interface DisplayToggleProps {
  showEncrypted: boolean;
  toggleEncrypted: () => void;
}

export function DisplayToggle({ showEncrypted, toggleEncrypted }: DisplayToggleProps) {
  return (
    <button 
      onClick={toggleEncrypted}
      className="text-xs bg-nexus-muted hover:bg-nexus/80 border border-nexus-muted px-2 py-1 rounded-md flex items-center gap-1"
    >
      <Eye className="w-3 h-3" />
      {showEncrypted ? 'Olvasható' : 'Titkosított'}
    </button>
  );
}
