
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface TeamMemberProps {
  name: string;
  role: string;
  avatar?: string;
}

function TeamMember({ name, role, avatar }: TeamMemberProps) {
  return (
    <div className="flex items-center space-x-4 border-b border-nexus-muted py-3 last:border-0">
      <Avatar>
        <AvatarImage src={avatar} />
        <AvatarFallback className="bg-nexus-muted">{name.substring(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-none truncate">{name}</p>
        <p className="text-xs text-muted-foreground truncate">{role}</p>
      </div>
    </div>
  );
}

export function TeamMembers() {
  const { data: profiles, isLoading } = useQuery({
    queryKey: ['team-members-profiles'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, avatar_url')
        .limit(20);
      return data ?? [];
    },
  });

  const members = (profiles ?? []).map(p => ({
    name: [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Névtelen',
    role: 'Felhasználó',
    avatar: p.avatar_url ?? undefined,
  }));

  return (
    <Card className="bg-nexus-muted border-nexus-muted h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-md font-medium">Csapattagok</CardTitle>
          <Badge className="bg-nexus-primary text-white hover:bg-nexus-primary/90">
            {members.length} Tag
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="px-6 py-0">
        {isLoading ? (
          <p className="text-sm text-muted-foreground py-4">Betöltés...</p>
        ) : members.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Inbox className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-sm">Nincs csapattag</p>
          </div>
        ) : (
          members.map((member, index) => (
            <TeamMember key={index} {...member} />
          ))
        )}
      </CardContent>
    </Card>
  );
}
