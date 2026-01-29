import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, MapPin, User, CreditCard, CheckCircle2, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useCompanyProfile, useOnboardingProgress } from '@/hooks/useCompany';
import { ONBOARDING_STEPS } from '@/lib/schemas/company';
import { StepBasicInfo } from './steps/StepBasicInfo';
import { StepAddress } from './steps/StepAddress';
import { StepRepresentative } from './steps/StepRepresentative';
import { StepBankAccount } from './steps/StepBankAccount';
import { StepSummary } from './steps/StepSummary';

const STEP_ICONS = [Building2, MapPin, User, CreditCard, CheckCircle2];

interface OnboardingWizardProps {
  onComplete?: () => void;
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { data: company, isLoading } = useCompanyProfile();
  const { currentStep, isCompleted, advanceStep, goBackStep, completeOnboarding, isAdvancing } = useOnboardingProgress();
  const [localStep, setLocalStep] = useState(1);

  useEffect(() => {
    if (company?.onboarding_step) {
      setLocalStep(company.onboarding_step);
    }
  }, [company?.onboarding_step]);

  const handleNext = async () => {
    if (localStep < 5) {
      await advanceStep();
      setLocalStep(prev => Math.min(prev + 1, 5));
    }
  };

  const handleBack = async () => {
    if (localStep > 1) {
      await goBackStep();
      setLocalStep(prev => Math.max(prev - 1, 1));
    }
  };

  const handleComplete = async () => {
    await completeOnboarding();
    onComplete?.();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isCompleted) {
    return (
      <Card className="border-green-500/20 bg-green-500/5">
        <CardHeader className="text-center">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <CardTitle className="text-2xl text-green-600">Cégbeállítás befejezve!</CardTitle>
          <CardDescription>
            A cége sikeresen regisztrálva lett. Mostantól hozzáférhet az összes funkcióhoz.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const progress = (localStep / 5) * 100;
  const currentStepConfig = ONBOARDING_STEPS.find(s => s.step === localStep);
  const StepIcon = STEP_ICONS[localStep - 1];

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <StepIcon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{currentStepConfig?.title}</CardTitle>
                <CardDescription>{currentStepConfig?.description}</CardDescription>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">
              {localStep} / 5
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          
          {/* Step indicators */}
          <div className="flex justify-between mt-4">
            {ONBOARDING_STEPS.map((step, index) => {
              const Icon = STEP_ICONS[index];
              const isActive = step.step === localStep;
              const isComplete = step.step < localStep;
              
              return (
                <div
                  key={step.step}
                  className={`flex flex-col items-center gap-1 ${
                    isActive ? 'text-primary' : isComplete ? 'text-green-500' : 'text-muted-foreground'
                  }`}
                >
                  <div className={`p-2 rounded-full ${
                    isActive ? 'bg-primary/20' : isComplete ? 'bg-green-500/20' : 'bg-muted'
                  }`}>
                    {isComplete ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  <span className="text-xs hidden sm:block">{step.title}</span>
                </div>
              );
            })}
          </div>
        </CardHeader>
      </Card>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={localStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <Card>
            <CardContent className="pt-6">
              {localStep === 1 && <StepBasicInfo onNext={handleNext} />}
              {localStep === 2 && <StepAddress onNext={handleNext} onBack={handleBack} />}
              {localStep === 3 && <StepRepresentative onNext={handleNext} onBack={handleBack} />}
              {localStep === 4 && <StepBankAccount onNext={handleNext} onBack={handleBack} />}
              {localStep === 5 && <StepSummary onComplete={handleComplete} onBack={handleBack} />}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation - Only show if not step 1 or step 5 (they have their own buttons) */}
      {localStep > 1 && localStep < 5 && (
        <div className="flex justify-between">
          <Button variant="outline" onClick={handleBack} disabled={isAdvancing}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Vissza
          </Button>
          <Button onClick={handleNext} disabled={isAdvancing}>
            {isAdvancing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Következő
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
