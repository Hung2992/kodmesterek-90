import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Building2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OnboardingWizard } from '@/components/company';

export default function CompanyOnboarding() {
  const navigate = useNavigate();

  const handleComplete = () => {
    navigate('/dashboard');
  };

  return (
    <>
      <Helmet>
        <title>Cégbeállítás | Kvantom-Zoo</title>
        <meta name="description" content="Állítsa be cégprofilját a Kvantom-Zoo rendszerben. Gyors és egyszerű onboarding folyamat." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl py-8">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="mb-4"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Vissza
            </Button>

            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Cégbeállítás</h1>
                <p className="text-muted-foreground">
                  Töltse ki cége adatait a teljes funkcionalitás eléréséhez
                </p>
              </div>
            </div>
          </div>

          {/* Wizard */}
          <OnboardingWizard onComplete={handleComplete} />
        </div>
      </div>
    </>
  );
}
