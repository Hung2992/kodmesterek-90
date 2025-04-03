
import React from 'react';
import { 
  Flame, 
  Shield, 
  Zap, 
  Cloud, 
  Lock 
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ChallengeCardProps {
  title: string;
  description: string;
  progress: number;
  icon: React.ReactNode;
  color: string;
}

function ChallengeCard({ title, description, progress, icon, color }: ChallengeCardProps) {
  return (
    <Card className="bg-nexus-muted border-nexus-muted hover:border-nexus-secondary/50 transition-all duration-300 overflow-hidden relative">
      <div className={`absolute top-0 left-0 w-1 h-full ${color}`}></div>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-md ${color.replace('bg-', 'bg-opacity-20 text-')}`}>
              {icon}
            </div>
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
          </div>
          <CardDescription className="text-right">
            {progress}%
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <Progress value={progress} className="h-1 mb-3" />
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

export function GlobalChallenges() {
  const challenges = [
    {
      title: "Éghajlatváltozás",
      description: "A globális hőmérséklet-emelkedés lassítása és a következmények enyhítése.",
      progress: 34,
      icon: <Flame className="h-4 w-4" />,
      color: "bg-red-500",
    },
    {
      title: "Kiberbiztonság",
      description: "Kritikus infrastruktúrák védelme a növekvő kibertámadásokkal szemben.",
      progress: 72,
      icon: <Shield className="h-4 w-4" />,
      color: "bg-blue-500",
    },
    {
      title: "Energiaválság",
      description: "Fenntartható energiaforrások fejlesztése és implementálása.",
      progress: 58,
      icon: <Zap className="h-4 w-4" />,
      color: "bg-yellow-500",
    },
    {
      title: "Mesterséges Intelligencia",
      description: "Etikus AI fejlesztés és szabályozás kialakítása.",
      progress: 45,
      icon: <Cloud className="h-4 w-4" />,
      color: "bg-purple-500",
    },
    {
      title: "Adatvédelem",
      description: "Személyes adatok védelme és adatkezelési szabványok fejlesztése.",
      progress: 66,
      icon: <Lock className="h-4 w-4" />,
      color: "bg-green-500",
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Globális Kihívások</h2>
        <button className="text-xs text-nexus-primary hover:text-nexus-secondary">
          Összes megtekintése
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {challenges.map((challenge, index) => (
          <ChallengeCard
            key={index}
            title={challenge.title}
            description={challenge.description}
            progress={challenge.progress}
            icon={challenge.icon}
            color={challenge.color}
          />
        ))}
      </div>
    </div>
  );
}
