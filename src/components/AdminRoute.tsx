import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AdminRouteProps {
  children: React.ReactNode;
}

/**
 * AdminRoute - Protected route component that verifies admin role
 * 
 * Security layers:
 * 1. Checks if user is authenticated (redirects to /auth if not)
 * 2. Verifies admin role via database (shows access denied if not admin)
 * 3. Server-side RLS policies remain the ultimate security boundary
 */
const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      setChecking(false);
      return;
    }

    checkAdminRole();
  }, [user]);

  const checkAdminRole = async () => {
    if (!user?.id) return;
    
    try {
      setChecking(true);
      
      // Call the get_user_roles function (secured to authenticated users only)
      const { data, error } = await supabase
        .rpc('get_user_roles', { _user_id: user.id });
      
      if (error) {
        console.error('Error checking admin role:', error);
        setIsAdmin(false);
        return;
      }
      
      // Check if user has admin role
      setIsAdmin(Array.isArray(data) && data.includes('admin'));
    } catch (error) {
      console.error('Error checking admin role:', error);
      setIsAdmin(false);
    } finally {
      setChecking(false);
    }
  };

  // Show loading while checking auth or admin status
  if (authLoading || checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Jogosultságok ellenőrzése...</p>
        </div>
      </div>
    );
  }

  // Redirect to auth if not authenticated
  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  // Show access denied if not admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="p-3 rounded-full bg-destructive/10">
                <ShieldAlert className="h-12 w-12 text-destructive" />
              </div>
            </div>
            <CardTitle className="text-xl">Hozzáférés megtagadva</CardTitle>
            <CardDescription>
              Nincs jogosultságod az admin felület megtekintéséhez.
              Ez a felület csak adminisztrátorok számára érhető el.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center text-sm text-muted-foreground">
              Ha úgy gondolod, hogy admin jogosultságot kellene kapnod,
              kérjük, lépj kapcsolatba a rendszergazdával.
            </div>
            <div className="flex flex-col gap-2">
              <Button 
                onClick={() => window.location.href = '/'}
                className="w-full"
              >
                Vissza a főoldalra
              </Button>
              <Button 
                variant="outline"
                onClick={() => window.location.href = '/account'}
                className="w-full"
              >
                Fiók beállítások
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};

export default AdminRoute;
