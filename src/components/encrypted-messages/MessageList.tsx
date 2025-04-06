
import React from 'react';
import { Message } from '@/types/message';
import { MessageItem } from './MessageItem';

interface MessageListProps {
  messages: Message[];
  showEncrypted: boolean;
  onDeleteMessage: (id: number) => void;
}

export function MessageList({ messages, showEncrypted, onDeleteMessage }: MessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <MessageItem 
          key={message.id} 
          message={message} 
          showEncrypted={showEncrypted}
          onDelete={onDeleteMessage}
        />
      ))}
    </div>
  );
}
