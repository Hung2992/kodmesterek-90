
export type UserRole = 'admin' | 'financial' | 'contract_manager' | 'user';

export type UserStatus = 'active' | 'inactive' | 'pending' | 'blocked';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phoneNumber?: string;
  company?: string;
  position?: string;
  address?: string;
  lastActive: Date | string;
  createdAt: Date | string;
}
