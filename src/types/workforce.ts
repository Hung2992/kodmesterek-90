/**
 * Workforce Management Types
 * 
 * Típusok: Freelancer, Alkalmazott, Alvállalkozó
 * Funkciók: Keresés, AI Matching, Szerződéskezelés, Fizetés
 */

export type WorkerType = 'freelancer' | 'employee' | 'contractor';
export type WorkerStatus = 'available' | 'busy' | 'on_project' | 'inactive';
export type ContractStatus = 'draft' | 'pending' | 'active' | 'completed' | 'terminated';
export type PaymentStatus = 'pending' | 'approved' | 'paid' | 'overdue' | 'cancelled';
export type SkillLevel = 'junior' | 'mid' | 'senior' | 'expert';

export interface Skill {
  id: string;
  name: string;
  level: SkillLevel;
  yearsOfExperience: number;
  verified: boolean;
}

export interface Worker {
  id: string;
  type: WorkerType;
  status: WorkerStatus;
  
  // Personal info
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  
  // Professional info
  title: string;
  company?: string; // For contractors
  skills: Skill[];
  hourlyRate?: number;
  projectRate?: number;
  currency: string;
  
  // Location & availability
  location: string;
  timezone: string;
  availability: number; // Hours per week
  startDate?: string; // When available to start
  
  // Ratings & history
  rating: number; // 0-5
  completedProjects: number;
  totalEarnings: number;
  
  // Metadata
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  requiredSkills: string[];
  budget: number;
  budgetType: 'hourly' | 'fixed' | 'monthly';
  currency: string;
  duration: number; // In days
  startDate: string;
  endDate?: string;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  assignedWorkers: string[]; // Worker IDs
  createdBy: string;
  createdAt: string;
}

export interface WorkerMatch {
  worker: Worker;
  matchScore: number; // 0-100
  matchReasons: string[];
  availabilityMatch: boolean;
  budgetMatch: boolean;
  skillMatch: number; // 0-100
}

export interface WorkContract {
  id: string;
  workerId: string;
  projectId?: string;
  type: WorkerType;
  status: ContractStatus;
  
  // Terms
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  rate: number;
  rateType: 'hourly' | 'fixed' | 'monthly';
  currency: string;
  paymentTerms: string; // e.g., "Net 30"
  
  // Documents
  documentUrl?: string;
  signedByWorker: boolean;
  signedByCompany: boolean;
  signedAt?: string;
  
  // Metadata
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  workerId: string;
  contractId: string;
  status: PaymentStatus;
  
  // Amount
  grossAmount: number;
  tax: number;
  netAmount: number;
  currency: string;
  
  // Period
  periodStart: string;
  periodEnd: string;
  hoursWorked?: number;
  
  // Payment details
  invoiceNumber?: string;
  invoiceUrl?: string;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: string;
  transactionId?: string;
  
  // Notes
  description?: string;
  notes?: string;
  
  // Metadata
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkerFilter {
  types?: WorkerType[];
  skills?: string[];
  skillLevels?: SkillLevel[];
  status?: WorkerStatus[];
  minRating?: number;
  maxHourlyRate?: number;
  minAvailability?: number;
  location?: string;
  searchQuery?: string;
}

export interface PaymentSummary {
  totalPending: number;
  totalApproved: number;
  totalPaid: number;
  totalOverdue: number;
  currency: string;
}
