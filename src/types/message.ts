
export interface Message {
  id: number;
  sender: string;
  senderInitials: string;
  content: string;
  encryptedContent?: string;
  timestamp: string;
  encrypted: boolean;
  isOwn: boolean;
  securityLevel?: 'high' | 'medium' | 'low';
  isDeleted?: boolean;
}
