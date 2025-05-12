
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Search, Edit, Eye, Trash2, Users, Filter } from 'lucide-react';
import { UserDetails } from './UserDetails';
import { UserForm } from './UserForm';
import { User, UserRole, UserStatus } from "@/types/user";

// Példa felhasználói adatok
const sampleUsers: User[] = [
  { 
    id: '1', 
    name: 'Nagy János', 
    email: 'nagy.janos@example.com', 
    role: 'admin', 
    status: 'active',
    phoneNumber: '+36 20 123 4567',
    company: 'QM.AI Kft.',
    position: 'Ügyvezető',
    address: 'Budapest, Példa utca 1.',
    lastActive: '2023-06-14',
    createdAt: '2023-01-10'
  },
  { 
    id: '2', 
    name: 'Kovács Béla', 
    email: 'kovacs.bela@example.com', 
    role: 'financial', 
    status: 'active',
    phoneNumber: '+36 30 987 6543',
    company: 'QM.AI Kft.',
    position: 'Pénzügyi vezető',
    address: 'Budapest, Példa utca 2.',
    lastActive: '2023-06-12',
    createdAt: '2023-01-15'
  },
  { 
    id: '3', 
    name: 'Szabó Éva', 
    email: 'szabo.eva@example.com', 
    role: 'contract_manager', 
    status: 'active',
    phoneNumber: '+36 70 555 4444',
    company: 'QM.AI Kft.',
    position: 'Jogtanácsos',
    address: 'Budapest, Példa utca 3.',
    lastActive: '2023-06-10',
    createdAt: '2023-02-01'
  },
  { 
    id: '4', 
    name: 'Tóth Anna', 
    email: 'toth.anna@example.com', 
    role: 'user', 
    status: 'inactive',
    phoneNumber: '+36 20 111 2222',
    company: 'Partnerválallat Kft.',
    position: 'Menedzser',
    address: 'Budapest, Másik utca 10.',
    lastActive: '2023-05-22',
    createdAt: '2023-03-05'
  },
  { 
    id: '5', 
    name: 'Horváth Péter', 
    email: 'horvath.peter@example.com', 
    role: 'user', 
    status: 'pending',
    company: 'Külső Kft.',
    lastActive: '2023-06-13',
    createdAt: '2023-06-01'
  },
];

export function UsersManagement() {
  const [users, setUsers] = useState<User[]>(sampleUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | undefined>(undefined);
  const [isNewUser, setIsNewUser] = useState(false);

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setIsDetailsOpen(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setIsNewUser(false);
    setIsFormOpen(true);
  };

  const handleNewUser = () => {
    setEditingUser(undefined);
    setIsNewUser(true);
    setIsFormOpen(true);
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Biztosan törölni szeretnéd ezt a felhasználót?')) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  const handleSubmitUser = (data: Partial<User>) => {
    if (isNewUser) {
      const newUser: User = {
        id: String(Date.now()),
        name: data.name || '',
        email: data.email || '',
        role: (data.role as UserRole) || 'user',
        status: (data.status as UserStatus) || 'active',
        phoneNumber: data.phoneNumber,
        company: data.company,
        position: data.position,
        address: data.address,
        lastActive: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      setUsers([...users, newUser]);
    } else if (editingUser) {
      setUsers(users.map(user => 
        user.id === editingUser.id ? { ...user, ...data } : user
      ));
    }
  };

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

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Adminisztrátor';
      case 'financial': return 'Pénzügyi felelős';
      case 'contract_manager': return 'Szerződés kezelő';
      case 'user': return 'Felhasználó';
      default: return role;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return 'Aktív';
      case 'inactive': return 'Inaktív';
      case 'pending': return 'Függőben';
      case 'blocked': return 'Letiltva';
      default: return status;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Users className="h-6 w-6" />
              Felhasználók kezelése
            </CardTitle>
            <CardDescription>Felhasználók és jogosultságok kezelése</CardDescription>
          </div>
          <Button className="flex items-center gap-2" onClick={handleNewUser}>
            <PlusCircle className="h-4 w-4" />
            Új felhasználó
          </Button>
        </CardHeader>
        
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Keresés név, email vagy státusz alapján..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="ml-2 flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Szűrés
            </Button>
          </div>
          
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Név</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Szerepkör</TableHead>
                  <TableHead>Státusz</TableHead>
                  <TableHead>Utolsó aktivitás</TableHead>
                  <TableHead className="text-right">Műveletek</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge className={getRoleColor(user.role)}>
                        {getRoleLabel(user.role)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(user.status)}>
                        {getStatusLabel(user.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(user.lastActive).toLocaleDateString('hu-HU')}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleViewUser(user)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      Nincs találat a keresési feltételeknek megfelelően.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {selectedUser && (
        <div className={`fixed inset-0 bg-black/50 flex items-center justify-center z-50 ${
          isDetailsOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        } transition-opacity`}>
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Felhasználó részletei</h2>
              <Button variant="ghost" onClick={() => setIsDetailsOpen(false)}>
                Bezárás
              </Button>
            </div>
            <UserDetails 
              user={selectedUser} 
              onEdit={handleEditUser}
            />
          </div>
        </div>
      )}

      <UserForm 
        user={editingUser}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleSubmitUser}
        isNew={isNewUser}
      />
    </div>
  );
}
