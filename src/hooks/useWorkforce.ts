/**
 * useWorkforce - Hook for workforce management operations
 * 
 * Provides search, filter, CRUD operations for workers, contracts, and payments
 */

import { useState, useMemo, useCallback } from 'react';
import { 
  Worker, 
  WorkerFilter, 
  WorkContract, 
  Payment, 
  PaymentSummary,
  WorkerType,
  WorkerStatus 
} from '@/types/workforce';

// Mock data for demonstration
const mockWorkers: Worker[] = [
  {
    id: '1',
    type: 'freelancer',
    status: 'available',
    firstName: 'Kovács',
    lastName: 'Péter',
    email: 'kovacs.peter@example.com',
    phone: '+36 30 123 4567',
    title: 'Senior React Developer',
    skills: [
      { id: '1', name: 'React', level: 'expert', yearsOfExperience: 5, verified: true },
      { id: '2', name: 'TypeScript', level: 'senior', yearsOfExperience: 4, verified: true },
      { id: '3', name: 'Node.js', level: 'mid', yearsOfExperience: 3, verified: false },
    ],
    hourlyRate: 15000,
    currency: 'HUF',
    location: 'Budapest, HU',
    timezone: 'Europe/Budapest',
    availability: 40,
    rating: 4.8,
    completedProjects: 23,
    totalEarnings: 5400000,
    createdAt: '2023-01-15',
    updatedAt: '2024-01-20',
    lastActiveAt: '2024-01-25',
  },
  {
    id: '2',
    type: 'employee',
    status: 'on_project',
    firstName: 'Nagy',
    lastName: 'Anna',
    email: 'nagy.anna@example.com',
    title: 'UX Designer',
    skills: [
      { id: '4', name: 'Figma', level: 'expert', yearsOfExperience: 6, verified: true },
      { id: '5', name: 'UI Design', level: 'expert', yearsOfExperience: 6, verified: true },
    ],
    hourlyRate: 12000,
    currency: 'HUF',
    location: 'Debrecen, HU',
    timezone: 'Europe/Budapest',
    availability: 40,
    rating: 4.9,
    completedProjects: 45,
    totalEarnings: 8200000,
    createdAt: '2022-06-01',
    updatedAt: '2024-01-18',
    lastActiveAt: '2024-01-25',
  },
  {
    id: '3',
    type: 'contractor',
    status: 'available',
    firstName: 'Szabó',
    lastName: 'László',
    email: 'szabo.laszlo@techcorp.hu',
    title: 'DevOps Engineer',
    company: 'TechCorp Solutions Kft.',
    skills: [
      { id: '6', name: 'AWS', level: 'expert', yearsOfExperience: 7, verified: true },
      { id: '7', name: 'Docker', level: 'expert', yearsOfExperience: 5, verified: true },
      { id: '8', name: 'Kubernetes', level: 'senior', yearsOfExperience: 4, verified: true },
    ],
    projectRate: 2500000,
    currency: 'HUF',
    location: 'Szeged, HU',
    timezone: 'Europe/Budapest',
    availability: 32,
    rating: 4.7,
    completedProjects: 18,
    totalEarnings: 12500000,
    createdAt: '2023-03-10',
    updatedAt: '2024-01-22',
    lastActiveAt: '2024-01-24',
  },
  {
    id: '4',
    type: 'freelancer',
    status: 'busy',
    firstName: 'Tóth',
    lastName: 'Eszter',
    email: 'toth.eszter@example.com',
    title: 'Full Stack Developer',
    skills: [
      { id: '9', name: 'Python', level: 'senior', yearsOfExperience: 4, verified: true },
      { id: '10', name: 'Django', level: 'senior', yearsOfExperience: 4, verified: true },
      { id: '11', name: 'React', level: 'mid', yearsOfExperience: 2, verified: false },
    ],
    hourlyRate: 18000,
    currency: 'HUF',
    location: 'Pécs, HU',
    timezone: 'Europe/Budapest',
    availability: 20,
    rating: 4.6,
    completedProjects: 12,
    totalEarnings: 3200000,
    createdAt: '2023-08-20',
    updatedAt: '2024-01-19',
    lastActiveAt: '2024-01-25',
  },
];

const mockContracts: WorkContract[] = [
  {
    id: 'c1',
    workerId: '1',
    projectId: 'p1',
    type: 'freelancer',
    status: 'active',
    title: 'React Frontend Fejlesztés',
    description: 'Admin dashboard fejlesztése React és TypeScript használatával',
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    rate: 15000,
    rateType: 'hourly',
    currency: 'HUF',
    paymentTerms: 'Net 15',
    signedByWorker: true,
    signedByCompany: true,
    signedAt: '2023-12-28',
    createdBy: 'admin',
    createdAt: '2023-12-20',
    updatedAt: '2024-01-01',
  },
  {
    id: 'c2',
    workerId: '3',
    type: 'contractor',
    status: 'pending',
    title: 'Cloud Infrastructure Setup',
    description: 'AWS infrastruktúra tervezése és implementálása',
    startDate: '2024-02-01',
    rate: 2500000,
    rateType: 'fixed',
    currency: 'HUF',
    paymentTerms: 'Net 30',
    signedByWorker: false,
    signedByCompany: true,
    createdBy: 'admin',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15',
  },
];

const mockPayments: Payment[] = [
  {
    id: 'pay1',
    workerId: '1',
    contractId: 'c1',
    status: 'paid',
    grossAmount: 600000,
    tax: 90000,
    netAmount: 510000,
    currency: 'HUF',
    periodStart: '2024-01-01',
    periodEnd: '2024-01-15',
    hoursWorked: 40,
    invoiceNumber: 'INV-2024-001',
    dueDate: '2024-01-30',
    paidAt: '2024-01-28',
    paymentMethod: 'bank_transfer',
    description: 'Január első fele',
    createdBy: 'admin',
    createdAt: '2024-01-16',
    updatedAt: '2024-01-28',
  },
  {
    id: 'pay2',
    workerId: '1',
    contractId: 'c1',
    status: 'pending',
    grossAmount: 720000,
    tax: 108000,
    netAmount: 612000,
    currency: 'HUF',
    periodStart: '2024-01-16',
    periodEnd: '2024-01-31',
    hoursWorked: 48,
    dueDate: '2024-02-15',
    description: 'Január második fele',
    createdBy: 'admin',
    createdAt: '2024-02-01',
    updatedAt: '2024-02-01',
  },
];

export const useWorkforce = () => {
  const [workers, setWorkers] = useState<Worker[]>(mockWorkers);
  const [contracts, setContracts] = useState<WorkContract[]>(mockContracts);
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [filter, setFilter] = useState<WorkerFilter>({});
  const [loading, setLoading] = useState(false);

  // Filter workers based on current filter state
  const filteredWorkers = useMemo(() => {
    return workers.filter(worker => {
      if (filter.types?.length && !filter.types.includes(worker.type)) return false;
      if (filter.status?.length && !filter.status.includes(worker.status)) return false;
      if (filter.minRating && worker.rating < filter.minRating) return false;
      if (filter.maxHourlyRate && worker.hourlyRate && worker.hourlyRate > filter.maxHourlyRate) return false;
      if (filter.minAvailability && worker.availability < filter.minAvailability) return false;
      if (filter.location && !worker.location.toLowerCase().includes(filter.location.toLowerCase())) return false;
      
      if (filter.skills?.length) {
        const workerSkillNames = worker.skills.map(s => s.name.toLowerCase());
        const hasMatchingSkill = filter.skills.some(skill => 
          workerSkillNames.includes(skill.toLowerCase())
        );
        if (!hasMatchingSkill) return false;
      }
      
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        const searchable = `${worker.firstName} ${worker.lastName} ${worker.title} ${worker.email}`.toLowerCase();
        if (!searchable.includes(query)) return false;
      }
      
      return true;
    });
  }, [workers, filter]);

  // Get worker by ID
  const getWorker = useCallback((id: string) => {
    return workers.find(w => w.id === id);
  }, [workers]);

  // Get contracts for a worker
  const getWorkerContracts = useCallback((workerId: string) => {
    return contracts.filter(c => c.workerId === workerId);
  }, [contracts]);

  // Get payments for a worker
  const getWorkerPayments = useCallback((workerId: string) => {
    return payments.filter(p => p.workerId === workerId);
  }, [payments]);

  // Calculate payment summary
  const paymentSummary: PaymentSummary = useMemo(() => {
    const summary = { totalPending: 0, totalApproved: 0, totalPaid: 0, totalOverdue: 0, currency: 'HUF' };
    
    payments.forEach(p => {
      switch (p.status) {
        case 'pending': summary.totalPending += p.grossAmount; break;
        case 'approved': summary.totalApproved += p.grossAmount; break;
        case 'paid': summary.totalPaid += p.grossAmount; break;
        case 'overdue': summary.totalOverdue += p.grossAmount; break;
      }
    });
    
    return summary;
  }, [payments]);

  // Worker stats
  const workerStats = useMemo(() => ({
    total: workers.length,
    byType: {
      freelancer: workers.filter(w => w.type === 'freelancer').length,
      employee: workers.filter(w => w.type === 'employee').length,
      contractor: workers.filter(w => w.type === 'contractor').length,
    },
    byStatus: {
      available: workers.filter(w => w.status === 'available').length,
      busy: workers.filter(w => w.status === 'busy').length,
      on_project: workers.filter(w => w.status === 'on_project').length,
      inactive: workers.filter(w => w.status === 'inactive').length,
    },
    avgRating: workers.reduce((sum, w) => sum + w.rating, 0) / workers.length,
  }), [workers]);

  // Add new worker
  const addWorker = useCallback((worker: Omit<Worker, 'id' | 'createdAt' | 'updatedAt' | 'lastActiveAt'>) => {
    const newWorker: Worker = {
      ...worker,
      id: `w${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };
    setWorkers(prev => [...prev, newWorker]);
    return newWorker;
  }, []);

  // Update worker
  const updateWorker = useCallback((id: string, updates: Partial<Worker>) => {
    setWorkers(prev => prev.map(w => 
      w.id === id ? { ...w, ...updates, updatedAt: new Date().toISOString() } : w
    ));
  }, []);

  // Add contract
  const addContract = useCallback((contract: Omit<WorkContract, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newContract: WorkContract = {
      ...contract,
      id: `c${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setContracts(prev => [...prev, newContract]);
    return newContract;
  }, []);

  // Add payment
  const addPayment = useCallback((payment: Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPayment: Payment = {
      ...payment,
      id: `pay${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPayments(prev => [...prev, newPayment]);
    return newPayment;
  }, []);

  // Approve payment
  const approvePayment = useCallback((id: string) => {
    setPayments(prev => prev.map(p => 
      p.id === id ? { ...p, status: 'approved' as const, updatedAt: new Date().toISOString() } : p
    ));
  }, []);

  // Mark payment as paid
  const markPaymentPaid = useCallback((id: string, transactionId?: string) => {
    setPayments(prev => prev.map(p => 
      p.id === id ? { 
        ...p, 
        status: 'paid' as const, 
        paidAt: new Date().toISOString(),
        transactionId,
        updatedAt: new Date().toISOString() 
      } : p
    ));
  }, []);

  return {
    // Data
    workers,
    filteredWorkers,
    contracts,
    payments,
    
    // Filter
    filter,
    setFilter,
    
    // Stats
    workerStats,
    paymentSummary,
    
    // Operations
    getWorker,
    getWorkerContracts,
    getWorkerPayments,
    addWorker,
    updateWorker,
    addContract,
    addPayment,
    approvePayment,
    markPaymentPaid,
    
    // State
    loading,
  };
};
