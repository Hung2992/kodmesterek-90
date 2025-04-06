
import React from 'react';
import { Message } from '@/types/message';
import { MessageItem } from './MessageItem';

interface MessageListProps {
  messages: Message[];
  showEncrypted: boolean;
}

export function MessageList({ messages, showEncrypted }: MessageListProps) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <MessageItem 
          key={message.id} 
          message={message} 
          showEncrypted={showEncrypted}
        />
      ))}
    </div>
  );
}
