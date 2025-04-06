
import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { EncryptionLevelSelector } from './EncryptionLevelSelector';

interface MessageFormProps {
  onSendMessage: (content: string, encryptionLevel: 'high' | 'medium' | 'low') => void;
}

export function MessageForm({ onSendMessage }: MessageFormProps) {
  const [inputValue, setInputValue] = useState("");
  const [encryptionLevel, setEncryptionLevel] = useState<'high' | 'medium' | 'low'>('high');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    onSendMessage(inputValue, encryptionLevel);
    setInputValue("");
  };
  
  return (
    <div className="p-3 border-t border-nexus-muted">
      <EncryptionLevelSelector 
        encryptionLevel={encryptionLevel}
        setEncryptionLevel={setEncryptionLevel}
      />
      
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Írj egy titkosított üzenetet..."
          className="flex-1 bg-nexus border border-nexus-muted rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-nexus-secondary"
        />
        <button 
          type="submit"
          className="bg-nexus-primary hover:bg-nexus-primary/90 text-white rounded-md p-1.5 transition-colors"
          disabled={!inputValue.trim()}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
