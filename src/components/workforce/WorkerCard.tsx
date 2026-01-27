/**
 * WorkerCard - Worker profil kártya komponens
 */

import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Star, 
  MapPin, 
  Clock, 
  Briefcase, 
  Mail,
  Phone,
  CheckCircle,
  Users,
  Building2
} from 'lucide-react';
import { Worker, WorkerType } from '@/types/workforce';
import { cn } from '@/lib/utils';

interface WorkerCardProps {
  worker: Worker;
  onSelect?: (worker: Worker) => void;
  onContact?: (worker: Worker) => void;
  onViewProfile?: (worker: Worker) => void;
  compact?: boolean;
  selected?: boolean;
  matchScore?: number;
  matchReasons?: string[];
}

const TYPE_CONFIG: Record<WorkerType, { label: string; icon: React.ElementType; color: string }> = {
  freelancer: { label: 'Freelancer', icon: Users, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' },
  employee: { label: 'Alkalmazott', icon: Briefcase, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  contractor: { label: 'Alvállalkozó', icon: Building2, color: 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300' },
};

const STATUS_CONFIG = {
  available: { label: 'Elérhető', color: 'bg-green-500' },
  busy: { label: 'Foglalt', color: 'bg-yellow-500' },
  on_project: { label: 'Projekten', color: 'bg-blue-500' },
  inactive: { label: 'Inaktív', color: 'bg-gray-500' },
};

export const WorkerCard: React.FC<WorkerCardProps> = ({
  worker,
  onSelect,
  onContact,
  onViewProfile,
  compact = false,
  selected = false,
  matchScore,
  matchReasons,
}) => {
  const typeConfig = TYPE_CONFIG[worker.type];
  const statusConfig = STATUS_CONFIG[worker.status];
  const TypeIcon = typeConfig.icon;

  const initials = `${worker.firstName[0]}${worker.lastName[0]}`;
  const fullName = `${worker.firstName} ${worker.lastName}`;
  
  const topSkills = worker.skills.slice(0, 4);
  const rate = worker.hourlyRate 
    ? `${worker.hourlyRate.toLocaleString()} ${worker.currency}/óra`
    : worker.projectRate 
      ? `${worker.projectRate.toLocaleString()} ${worker.currency}/projekt`
      : 'Egyedi árazás';

  return (
    <Card 
      className={cn(
        'transition-all hover:shadow-md',
        selected && 'ring-2 ring-primary',
        onSelect && 'cursor-pointer'
      )}
      onClick={() => onSelect?.(worker)}
    >
      <CardContent className={cn('pt-4', compact ? 'pb-2' : 'pb-4')}>
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="relative">
            <Avatar className={compact ? 'h-10 w-10' : 'h-14 w-14'}>
              <AvatarImage src={worker.avatarUrl} alt={fullName} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span 
              className={cn(
                'absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background',
                statusConfig.color
              )}
              title={statusConfig.label}
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold truncate">{fullName}</h3>
                <p className="text-sm text-muted-foreground truncate">{worker.title}</p>
              </div>
              
              {/* Match score badge */}
              {matchScore !== undefined && (
                <Badge 
                  variant={matchScore >= 80 ? 'default' : matchScore >= 60 ? 'secondary' : 'outline'}
                  className="shrink-0"
                >
                  {matchScore}% match
                </Badge>
              )}
            </div>

            {/* Type & Rating */}
            <div className="flex items-center gap-3 mt-2 text-sm">
              <Badge variant="secondary" className={cn('gap-1', typeConfig.color)}>
                <TypeIcon className="h-3 w-3" />
                {typeConfig.label}
              </Badge>
              
              <span className="flex items-center gap-1 text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                {worker.rating.toFixed(1)}
              </span>
              
              <span className="text-muted-foreground">
                {worker.completedProjects} projekt
              </span>
            </div>

            {!compact && (
              <>
                {/* Skills */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {topSkills.map(skill => (
                    <Badge key={skill.id} variant="outline" className="text-xs gap-1">
                      {skill.name}
                      {skill.verified && <CheckCircle className="h-2.5 w-2.5 text-green-500" />}
                    </Badge>
                  ))}
                  {worker.skills.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{worker.skills.length - 4}
                    </Badge>
                  )}
                </div>

                {/* Match reasons */}
                {matchReasons && matchReasons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {matchReasons.slice(0, 3).map((reason, i) => (
                      <span key={i} className="text-xs text-green-600 dark:text-green-400">
                        ✓ {reason}
                      </span>
                    ))}
                  </div>
                )}

                {/* Location & availability */}
                <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {worker.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {worker.availability} óra/hét
                  </span>
                </div>

                {/* Rate */}
                <div className="mt-3 font-semibold text-primary">
                  {rate}
                </div>
              </>
            )}
          </div>
        </div>
      </CardContent>

      {!compact && (
        <CardFooter className="pt-0 gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={(e) => { e.stopPropagation(); onViewProfile?.(worker); }}
          >
            Profil
          </Button>
          <Button 
            size="sm" 
            className="flex-1"
            onClick={(e) => { e.stopPropagation(); onContact?.(worker); }}
          >
            <Mail className="h-4 w-4 mr-1" />
            Kapcsolat
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};
