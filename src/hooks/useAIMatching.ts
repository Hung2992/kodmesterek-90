/**
 * useAIMatching - AI-powered worker-project matching hook
 * 
 * Provides intelligent matching between workers and projects based on:
 * - Skills compatibility
 * - Availability
 * - Budget fit
 * - Rating & experience
 * - Location preferences
 */

import { useState, useCallback } from 'react';
import { Worker, WorkerMatch, Project, Skill } from '@/types/workforce';

interface MatchCriteria {
  requiredSkills: string[];
  budget: number;
  budgetType: 'hourly' | 'fixed' | 'monthly';
  duration?: number; // days
  startDate?: string;
  preferredLocation?: string;
  minRating?: number;
  workType?: ('freelancer' | 'employee' | 'contractor')[];
}

export const useAIMatching = () => {
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<WorkerMatch[]>([]);

  /**
   * Calculate skill match percentage
   */
  const calculateSkillMatch = (workerSkills: Skill[], requiredSkills: string[]): number => {
    if (requiredSkills.length === 0) return 100;
    
    const workerSkillNames = workerSkills.map(s => s.name.toLowerCase());
    let matchCount = 0;
    let weightedScore = 0;
    
    requiredSkills.forEach(skill => {
      const normalizedSkill = skill.toLowerCase();
      const matchingSkill = workerSkills.find(ws => 
        ws.name.toLowerCase() === normalizedSkill
      );
      
      if (matchingSkill) {
        matchCount++;
        // Weight by skill level
        const levelWeights = { junior: 0.5, mid: 0.7, senior: 0.9, expert: 1.0 };
        weightedScore += levelWeights[matchingSkill.level] * (matchingSkill.verified ? 1.1 : 1);
      }
    });
    
    const baseMatch = (matchCount / requiredSkills.length) * 100;
    const weightedMatch = (weightedScore / requiredSkills.length) * 100;
    
    return Math.min(100, Math.round((baseMatch + weightedMatch) / 2));
  };

  /**
   * Check budget compatibility
   */
  const checkBudgetFit = (worker: Worker, budget: number, budgetType: string): boolean => {
    if (budgetType === 'hourly' && worker.hourlyRate) {
      return worker.hourlyRate <= budget;
    }
    if (budgetType === 'fixed' && worker.projectRate) {
      return worker.projectRate <= budget;
    }
    if (budgetType === 'monthly' && worker.hourlyRate) {
      // Assume ~160 hours per month
      return worker.hourlyRate * 160 <= budget;
    }
    return true;
  };

  /**
   * Check availability
   */
  const checkAvailability = (worker: Worker, startDate?: string): boolean => {
    if (worker.status === 'inactive') return false;
    if (worker.status === 'available') return true;
    if (worker.status === 'busy' && worker.availability > 0) return true;
    if (worker.startDate && startDate) {
      return new Date(worker.startDate) <= new Date(startDate);
    }
    return worker.status !== 'busy';
  };

  /**
   * Generate match reasons
   */
  const generateMatchReasons = (
    worker: Worker, 
    skillMatch: number, 
    budgetMatch: boolean, 
    criteria: MatchCriteria
  ): string[] => {
    const reasons: string[] = [];
    
    if (skillMatch >= 90) {
      reasons.push('Kiváló skill egyezés');
    } else if (skillMatch >= 70) {
      reasons.push('Jó skill egyezés');
    }
    
    if (worker.rating >= 4.5) {
      reasons.push(`Kiemelkedő értékelés (${worker.rating}★)`);
    }
    
    if (worker.completedProjects >= 20) {
      reasons.push(`Tapasztalt (${worker.completedProjects} projekt)`);
    }
    
    if (budgetMatch && worker.hourlyRate) {
      reasons.push('Költségvetésbe illeszkedik');
    }
    
    if (worker.status === 'available') {
      reasons.push('Azonnal elérhető');
    }
    
    if (criteria.preferredLocation && worker.location.includes(criteria.preferredLocation)) {
      reasons.push('Preferált helyszínen');
    }
    
    const verifiedSkills = worker.skills.filter(s => s.verified).length;
    if (verifiedSkills > 0) {
      reasons.push(`${verifiedSkills} igazolt készség`);
    }
    
    return reasons;
  };

  /**
   * Find matching workers for given criteria
   */
  const findMatches = useCallback(async (
    workers: Worker[], 
    criteria: MatchCriteria
  ): Promise<WorkerMatch[]> => {
    setLoading(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const results: WorkerMatch[] = workers
      .filter(worker => {
        // Filter by work type if specified
        if (criteria.workType?.length && !criteria.workType.includes(worker.type)) {
          return false;
        }
        // Filter by minimum rating
        if (criteria.minRating && worker.rating < criteria.minRating) {
          return false;
        }
        return true;
      })
      .map(worker => {
        const skillMatch = calculateSkillMatch(worker.skills, criteria.requiredSkills);
        const budgetMatch = checkBudgetFit(worker, criteria.budget, criteria.budgetType);
        const availabilityMatch = checkAvailability(worker, criteria.startDate);
        
        // Calculate overall match score
        let score = skillMatch * 0.4; // Skills: 40%
        if (budgetMatch) score += 20; // Budget: 20%
        if (availabilityMatch) score += 15; // Availability: 15%
        score += (worker.rating / 5) * 15; // Rating: 15%
        score += Math.min(10, worker.completedProjects / 2); // Experience: up to 10%
        
        const matchReasons = generateMatchReasons(worker, skillMatch, budgetMatch, criteria);
        
        return {
          worker,
          matchScore: Math.round(score),
          matchReasons,
          availabilityMatch,
          budgetMatch,
          skillMatch,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
    
    setMatches(results);
    setLoading(false);
    
    return results;
  }, []);

  /**
   * Get top N matches
   */
  const getTopMatches = useCallback((count: number = 5): WorkerMatch[] => {
    return matches.slice(0, count);
  }, [matches]);

  /**
   * Clear matches
   */
  const clearMatches = useCallback(() => {
    setMatches([]);
  }, []);

  return {
    matches,
    loading,
    findMatches,
    getTopMatches,
    clearMatches,
  };
};
