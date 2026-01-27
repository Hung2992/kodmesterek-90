/**
 * AIMatchingPanel - AI-alapú munkaerő-projekt matching panel
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Sparkles, 
  Search, 
  Target, 
  Users,
  Briefcase,
  Building2,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { Worker, WorkerMatch, WorkerType } from '@/types/workforce';
import { useAIMatching } from '@/hooks/useAIMatching';
import { WorkerCard } from './WorkerCard';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface AIMatchingPanelProps {
  workers: Worker[];
  onSelectMatch?: (worker: Worker) => void;
  onHireMatch?: (worker: Worker) => void;
}

const SKILL_OPTIONS = [
  'React', 'TypeScript', 'Node.js', 'Python', 'AWS', 
  'Docker', 'Kubernetes', 'Figma', 'UI Design', 'DevOps',
  'Java', 'Go', 'PostgreSQL', 'MongoDB', 'GraphQL'
];

export const AIMatchingPanel: React.FC<AIMatchingPanelProps> = ({
  workers,
  onSelectMatch,
  onHireMatch,
}) => {
  const { matches, loading, findMatches } = useAIMatching();
  
  const [projectTitle, setProjectTitle] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [budget, setBudget] = useState(20000);
  const [budgetType, setBudgetType] = useState<'hourly' | 'fixed' | 'monthly'>('hourly');
  const [minRating, setMinRating] = useState(4);
  const [workTypes, setWorkTypes] = useState<WorkerType[]>(['freelancer', 'employee', 'contractor']);

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  const toggleWorkType = (type: WorkerType) => {
    setWorkTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleFindMatches = async () => {
    if (selectedSkills.length === 0) return;
    
    await findMatches(workers, {
      requiredSkills: selectedSkills,
      budget,
      budgetType,
      minRating,
      workType: workTypes.length > 0 ? workTypes : undefined,
    });
  };

  const topMatches = matches.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Criteria Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Matching
          </CardTitle>
          <CardDescription>
            Add meg a projekt követelményeit, és az AI megtalálja a legjobb jelölteket
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Project title */}
          <div className="space-y-2">
            <Label>Projekt neve (opcionális)</Label>
            <Input
              placeholder="pl. Admin Dashboard Fejlesztés"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
            />
          </div>

          {/* Required skills */}
          <div className="space-y-2">
            <Label>Szükséges készségek *</Label>
            <div className="flex flex-wrap gap-2">
              {SKILL_OPTIONS.map(skill => (
                <Badge
                  key={skill}
                  variant={selectedSkills.includes(skill) ? 'default' : 'outline'}
                  className="cursor-pointer hover:bg-primary/90"
                  onClick={() => toggleSkill(skill)}
                >
                  {skill}
                </Badge>
              ))}
            </div>
            {selectedSkills.length === 0 && (
              <p className="text-sm text-muted-foreground">Válassz legalább egy készséget</p>
            )}
          </div>

          {/* Budget */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Költségvetés: {budget.toLocaleString()} Ft</Label>
              <Slider
                value={[budget]}
                onValueChange={([value]) => setBudget(value)}
                min={5000}
                max={100000}
                step={1000}
              />
            </div>
            <div className="space-y-2">
              <Label>Díjazás típusa</Label>
              <Select value={budgetType} onValueChange={(v) => setBudgetType(v as typeof budgetType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly">Óradíj</SelectItem>
                  <SelectItem value="fixed">Fix projekt díj</SelectItem>
                  <SelectItem value="monthly">Havi díj</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Work types */}
          <div className="space-y-2">
            <Label>Munkaerő típus</Label>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="type-freelancer"
                  checked={workTypes.includes('freelancer')}
                  onCheckedChange={() => toggleWorkType('freelancer')}
                />
                <Label htmlFor="type-freelancer" className="flex items-center gap-1 cursor-pointer">
                  <Users className="h-4 w-4" /> Freelancer
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="type-employee"
                  checked={workTypes.includes('employee')}
                  onCheckedChange={() => toggleWorkType('employee')}
                />
                <Label htmlFor="type-employee" className="flex items-center gap-1 cursor-pointer">
                  <Briefcase className="h-4 w-4" /> Alkalmazott
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="type-contractor"
                  checked={workTypes.includes('contractor')}
                  onCheckedChange={() => toggleWorkType('contractor')}
                />
                <Label htmlFor="type-contractor" className="flex items-center gap-1 cursor-pointer">
                  <Building2 className="h-4 w-4" /> Alvállalkozó
                </Label>
              </div>
            </div>
          </div>

          {/* Min rating */}
          <div className="space-y-2">
            <Label>Minimum értékelés: {minRating}★</Label>
            <Slider
              value={[minRating]}
              onValueChange={([value]) => setMinRating(value)}
              min={0}
              max={5}
              step={0.5}
            />
          </div>

          {/* Search button */}
          <Button 
            onClick={handleFindMatches} 
            disabled={loading || selectedSkills.length === 0}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Keresés...
              </>
            ) : (
              <>
                <Target className="h-4 w-4 mr-2" />
                Legjobb jelöltek keresése
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {matches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Találatok
              </span>
              <Badge variant="secondary">{matches.length} jelölt</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {topMatches.map((match, index) => (
              <div key={match.worker.id} className="relative">
                {index === 0 && (
                  <div className="absolute -top-2 -left-2 z-10">
                    <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                      🏆 Legjobb találat
                    </Badge>
                  </div>
                )}
                <WorkerCard
                  worker={match.worker}
                  matchScore={match.matchScore}
                  matchReasons={match.matchReasons}
                  onViewProfile={() => onSelectMatch?.(match.worker)}
                  onContact={() => onHireMatch?.(match.worker)}
                />
              </div>
            ))}

            {matches.length > 5 && (
              <Button variant="outline" className="w-full">
                Összes találat ({matches.length})
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
