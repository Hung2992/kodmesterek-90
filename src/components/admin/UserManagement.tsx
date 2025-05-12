
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PlusCircle, Edit, Trash2, Eye } from 'lucide-react';

const users = [
  { id: 1, name: "Nagy János", email: "nagy.janos@example.com", role: "Admin", status: "Aktív", lastActive: "2023-06-14" },
  { id: 2, name: "Kovács Béla", email: "kovacs.bela@example.com", role: "Pénzügyi Felelős", status: "Aktív", lastActive: "2023-06-12" },
  { id: 3, name: "Szabó Éva", email: "szabo.eva@example.com", role: "Szerződés Menedzser", status: "Aktív", lastActive: "2023-06-10" },
  { id: 4, name: "Tóth Anna", email: "toth.anna@example.com", role: "Felhasználó", status: "Inaktív", lastActive: "2023-05-22" },
  { id: 5, name: "Horváth Péter", email: "horvath.peter@example.com", role: "Felhasználó", status: "Aktív", lastActive: "2023-06-13" },
];

export function UserManagement() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Felhasználók kezelése</CardTitle>
            <CardDescription>Rendszerhasználók és jogosultságaik kezelése</CardDescription>
          </div>
          <Button className="flex items-center gap-2">
            <PlusCircle className="h-4 w-4" />
            Új felhasználó
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Név</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Szerepkör</TableHead>
                <TableHead>Állapot</TableHead>
                <TableHead>Utolsó aktivitás</TableHead>
                <TableHead className="text-right">Műveletek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.role}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      user.status === 'Aktív' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {user.status}
                    </span>
                  </TableCell>
                  <TableCell>{user.lastActive}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
