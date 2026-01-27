/**
 * WorkerSearch - Worker keresés és szűrés komponens
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  Filter, 
  X, 
  ChevronDown, 
  ChevronUp,
  Users,
  Briefcase,
  Building2
} from 'lucide-react';
import { WorkerFilter, WorkerType, WorkerStatus } from '@/types/workforce';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface WorkerSearchProps {
  filter: WorkerFilter;
  onFilterChange: (filter: WorkerFilter) => void;
  totalResults: number;
}

const WORKER_TYPES: { value: WorkerType; label: string; icon: React.ElementType }[] = [
  { value: 'freelancer', label: 'Freelancer', icon: Users },
  { value: 'employee', label: 'Alkalmazott', icon: Briefcase },
  { value: 'contractor', label: 'Alvállalkozó', icon: Building2 },
];

const WORKER_STATUSES: { value: WorkerStatus; label: string; color: string }[] = [
  { value: 'available', label: 'Elérhető', color: 'bg-green-500' },
  { value: 'busy', label: 'Foglalt', color: 'bg-yellow-500' },
  { value: 'on_project', label: 'Projekten', color: 'bg-blue-500' },
  { value: 'inactive', label: 'Inaktív', color: 'bg-gray-500' },
];

const COMMON_SKILLS = [
  'React', 'TypeScript', 'Node.js', 'Python', 'AWS', 
  'Docker', 'Figma', 'UI Design', 'DevOps', 'Java'
];

export const WorkerSearch: React.FC<WorkerSearchProps> = ({
  filter,
  onFilterChange,
  totalResults,
}) => {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const updateFilter = (updates: Partial<WorkerFilter>) => {
    onFilterChange({ ...filter, ...updates });
  };

  const toggleType = (type: WorkerType) => {
    const current = filter.types || [];
    const updated = current.includes(type)
      ? current.filter(t => t !== type)
      : [...current, type];
    updateFilter({ types: updated.length ? updated : undefined });
  };

  const toggleStatus = (status: WorkerStatus) => {
    const current = filter.status || [];
    const updated = current.includes(status)
      ? current.filter(s => s !== status)
      : [...current, status];
    updateFilter({ status: updated.length ? updated : undefined });
  };

  const toggleSkill = (skill: string) => {
    const current = filter.skills || [];
    const updated = current.includes(skill)
      ? current.filter(s => s !== skill)
      : [...current, skill];
    updateFilter({ skills: updated.length ? updated : undefined });
  };

  const clearFilters = () => {
    onFilterChange({});
  };

  const hasActiveFilters = Object.keys(filter).some(key => {
    const value = filter[key as keyof WorkerFilter];
    return value !== undefined && (Array.isArray(value) ? value.length > 0 : true);
  });

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Keresés & Szűrés
          </CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4 mr-1" />
              Törlés
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Keresés név, titulus vagy email alapján..."
            value={filter.searchQuery || ''}
            onChange={(e) => updateFilter({ searchQuery: e.target.value || undefined })}
            className="pl-10"
          />
        </div>

        {/* Worker type filter */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Típus</Label>
          <div className="flex flex-wrap gap-2">
            {WORKER_TYPES.map(({ value, label, icon: Icon }) => (
              <Button
                key={value}
                variant={filter.types?.includes(value) ? 'default' : 'outline'}
                size="sm"
                onClick={() => toggleType(value)}
                className="gap-1"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Button>
            ))}
          </div>
        </div>

        {/* Status filter */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Státusz</Label>
          <div className="flex flex-wrap gap-2">
            {WORKER_STATUSES.map(({ value, label, color }) => (
              <Button
                key={value}
                variant={filter.status?.includes(value) ? 'default' : 'outline'}
                size="sm"
                onClick={() => toggleStatus(value)}
                className="gap-2"
              >
                <span className={`w-2 h-2 rounded-full ${color}`} />
                {label}
              </Button>
            ))}
          </div>
        </div>

        {/* Skills filter */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Készségek</Label>
          <div className="flex flex-wrap gap-2">
            {COMMON_SKILLS.map(skill => (
              <Badge
                key={skill}
                variant={filter.skills?.includes(skill) ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => toggleSkill(skill)}
              >
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        {/* Advanced filters */}
        <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="w-full">
              További szűrők
              {isAdvancedOpen ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 pt-4">
            {/* Minimum rating */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Min. értékelés: {filter.minRating || 0}★
              </Label>
              <Slider
                value={[filter.minRating || 0]}
                onValueChange={([value]) => updateFilter({ minRating: value || undefined })}
                max={5}
                step={0.5}
              />
            </div>

            {/* Max hourly rate */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Max. óradíj: {filter.maxHourlyRate ? `${filter.maxHourlyRate.toLocaleString()} Ft` : 'Nincs korlát'}
              </Label>
              <Slider
                value={[filter.maxHourlyRate || 50000]}
                onValueChange={([value]) => updateFilter({ maxHourlyRate: value < 50000 ? value : undefined })}
                max={50000}
                step={1000}
              />
            </div>

            {/* Min availability */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">
                Min. elérhetőség: {filter.minAvailability || 0} óra/hét
              </Label>
              <Slider
                value={[filter.minAvailability || 0]}
                onValueChange={([value]) => updateFilter({ minAvailability: value || undefined })}
                max={40}
                step={5}
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Helyszín</Label>
              <Input
                placeholder="pl. Budapest"
                value={filter.location || ''}
                onChange={(e) => updateFilter({ location: e.target.value || undefined })}
              />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Results count */}
        <div className="pt-2 border-t text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{totalResults}</span> találat
        </div>
      </CardContent>
    </Card>
  );
};
