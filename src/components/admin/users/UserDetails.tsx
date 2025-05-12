
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User } from "@/types/user";
import { CalendarDays, Mail, Phone, Building, MapPin, Shield } from 'lucide-react';

interface UserDetailsProps {
  user: User;
  onEdit: (user: User) => void;
}

export function UserDetails({ user, onEdit }: UserDetailsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'financial': return 'bg-blue-100 text-blue-800';
      case 'contract_manager': return 'bg-indigo-100 text-indigo-800';
      case 'user': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-2xl">{user.name}</CardTitle>
          <CardDescription className="mt-1 flex items-center gap-2">
            <Mail className="h-4 w-4" />
            {user.email}
          </CardDescription>
        </div>
        
        <div className="flex gap-2">
          <Badge className={getStatusColor(user.status)}>
            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
          </Badge>
          <Badge className={getRoleColor(user.role)}>
            {user.role.charAt(0).toUpperCase() + user.role.slice(1).replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {user.phoneNumber && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{user.phoneNumber}</span>
            </div>
          )}
          
          {user.company && (
            <div className="flex items-center gap-2">
              <Building className="h-4 w-4 text-muted-foreground" />
              <span>{user.company}</span>
              {user.position && <span className="text-muted-foreground">({user.position})</span>}
            </div>
          )}
          
          {user.address && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{user.address}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-muted-foreground" />
            <span>Hozzáférési szint: {user.role.charAt(0).toUpperCase() + user.role.slice(1).replace('_', ' ')}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            <span>Utolsó aktivitás: {new Date(user.lastActive).toLocaleDateString('hu-HU')}</span>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => onEdit(user)} variant="outline">
            Profil szerkesztése
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
