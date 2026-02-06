import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Mail, Lock, Github, Eye, EyeOff, User, ShieldCheck, Sparkles, ArrowLeft, KeyRound } from 'lucide-react';
import TurnstileWidget, { TurnstileWidgetRef } from '@/components/auth/TurnstileWidget';
import { useTurnstile } from '@/hooks/useTurnstile';
import { toast } from '@/hooks/use-toast';

const Auth = () => {
  const { user, signIn, signUp, signInWithGoogle, signInWithGitHub, signInWithMicrosoft, signInWithApple, resetPassword, updatePassword, signInWithMagicLink } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Check URL params for password reset mode
  const mode = searchParams.get('mode');
  const isResetMode = mode === 'reset';
  
  // View states: 'main' | 'forgot' | 'magic' | 'newPassword'
  const [view, setView] = useState<'main' | 'forgot' | 'magic' | 'newPassword'>(isResetMode ? 'newPassword' : 'main');
  
  // Turnstile CAPTCHA state
  const turnstileRef = useRef<TurnstileWidgetRef>(null);
  const { token: captchaToken, setToken: setCaptchaToken, isVerified: isCaptchaVerified, reset: resetCaptcha } = useTurnstile();
  
  // Fail-closed: CAPTCHA required in production, optional in dev
  const isProd = import.meta.env.PROD;
  const isCaptchaEnabled = isProd && !!import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Sign in form state
  const [signInData, setSignInData] = useState({
    email: '',
    password: ''
  });

  // Sign up form state
  const [signUpData, setSignUpData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    displayName: ''
  });
  
  // Forgot password / Magic link email
  const [resetEmail, setResetEmail] = useState('');
  
  // New password form
  const [newPasswordData, setNewPasswordData] = useState({
    password: '',
    confirmPassword: ''
  });

  // Redirect if already authenticated (except during password reset)
  useEffect(() => {
    if (user && !isResetMode) {
      navigate('/');
    }
  }, [user, navigate, isResetMode]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const { error } = await signIn(signInData.email, signInData.password);
    
    if (!error) {
      navigate('/');
    }
    
    setIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (signUpData.password !== signUpData.confirmPassword) {
      toast({
        title: "Jelszó hiba",
        description: "A jelszavak nem egyeznek",
        variant: "destructive",
      });
      return;
    }

    // Check CAPTCHA if enabled
    if (isCaptchaEnabled && !isCaptchaVerified) {
      toast({
        title: "CAPTCHA szükséges",
        description: "Kérjük, igazolja, hogy nem robot",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    const { error } = await signUp(
      signUpData.email, 
      signUpData.password,
      { full_name: signUpData.displayName },
      captchaToken || undefined
    );
    
    // Always reset CAPTCHA after attempt (token is one-time use)
    resetCaptcha();
    turnstileRef.current?.reset();
    
    if (!error) {
      // Stay on auth page to show success message
      setSignUpData({ email: '', password: '', confirmPassword: '', displayName: '' });
    }
    
    setIsLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    await signInWithGoogle();
    setIsLoading(false);
  };

  const handleGitHubSignIn = async () => {
    setIsLoading(true);
    await signInWithGitHub();
    setIsLoading(false);
  };

  const handleMicrosoftSignIn = async () => {
    setIsLoading(true);
    await signInWithMicrosoft();
    setIsLoading(false);
  };

  const handleAppleSignIn = async () => {
    setIsLoading(true);
    await signInWithApple();
    setIsLoading(false);
  };

  // Handle forgot password
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const { error } = await resetPassword(resetEmail);
    
    if (!error) {
      setResetEmail('');
      setView('main');
    }
    
    setIsLoading(false);
  };

  // Handle magic link
  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    const { error } = await signInWithMagicLink(resetEmail);
    
    if (!error) {
      setResetEmail('');
    }
    
    setIsLoading(false);
  };

  // Handle new password submit
  const handleNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPasswordData.password !== newPasswordData.confirmPassword) {
      toast({
        title: "Jelszó hiba",
        description: "A jelszavak nem egyeznek",
        variant: "destructive",
      });
      return;
    }
    
    if (newPasswordData.password.length < 6) {
      toast({
        title: "Jelszó túl rövid",
        description: "A jelszónak legalább 6 karakteresnek kell lennie",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    const { error } = await updatePassword(newPasswordData.password);
    
    if (!error) {
      setNewPasswordData({ password: '', confirmPassword: '' });
      navigate('/');
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Quantum Platform
          </h1>
          <p className="text-muted-foreground mt-2">
            Belépés a jövő technológiájába
          </p>
        </div>

        <Card className="w-full shadow-lg border-primary/10">
          {/* Forgot Password View */}
          {view === 'forgot' && (
            <>
              <CardHeader className="space-y-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setView('main')}
                  className="w-fit -ml-2 mb-2"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Vissza
                </Button>
                <CardTitle className="text-2xl text-center">Elfelejtett jelszó</CardTitle>
                <CardDescription className="text-center">
                  Add meg az email címedet és küldünk egy visszaállító linket
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reset-email">Email cím</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="reset-email"
                        type="email"
                        placeholder="pelda@email.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    <KeyRound className="h-4 w-4 mr-2" />
                    {isLoading ? 'Küldés...' : 'Visszaállító link küldése'}
                  </Button>
                </form>
              </CardContent>
            </>
          )}

          {/* Magic Link View */}
          {view === 'magic' && (
            <>
              <CardHeader className="space-y-1">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setView('main')}
                  className="w-fit -ml-2 mb-2"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Vissza
                </Button>
                <CardTitle className="text-2xl text-center">Magic Link bejelentkezés</CardTitle>
                <CardDescription className="text-center">
                  Jelszó nélküli bejelentkezés email linkkel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleMagicLink} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="magic-email">Email cím</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="magic-email"
                        type="email"
                        placeholder="pelda@email.com"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    {isLoading ? 'Küldés...' : 'Magic Link küldése'}
                  </Button>
                </form>
              </CardContent>
            </>
          )}

          {/* New Password View (after reset link clicked) */}
          {view === 'newPassword' && (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl text-center">Új jelszó beállítása</CardTitle>
                <CardDescription className="text-center">
                  Adj meg egy új, biztonságos jelszót
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleNewPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Új jelszó</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimum 6 karakter"
                        value={newPasswordData.password}
                        onChange={(e) => setNewPasswordData({ ...newPasswordData, password: e.target.value })}
                        className="pl-10 pr-10"
                        minLength={6}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="confirm-new-password">Jelszó megerősítése</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirm-new-password"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Jelszó ismétlése"
                        value={newPasswordData.confirmPassword}
                        onChange={(e) => setNewPasswordData({ ...newPasswordData, confirmPassword: e.target.value })}
                        className="pl-10 pr-10"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {newPasswordData.password !== newPasswordData.confirmPassword && newPasswordData.confirmPassword && (
                      <p className="text-sm text-destructive">A jelszavak nem egyeznek</p>
                    )}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={isLoading || newPasswordData.password !== newPasswordData.confirmPassword}
                  >
                    {isLoading ? 'Mentés...' : 'Jelszó mentése'}
                  </Button>
                </form>
              </CardContent>
            </>
          )}

          {/* Main Auth View */}
          {view === 'main' && (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl text-center">Hitelesítés</CardTitle>
                <CardDescription className="text-center">
                  Jelentkezz be vagy regisztrálj a folytatáshoz
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="signin" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="signin">Bejelentkezés</TabsTrigger>
                    <TabsTrigger value="signup">Regisztráció</TabsTrigger>
                  </TabsList>
              
              <TabsContent value="signin" className="space-y-4 mt-6">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email cím</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-email"
                        type="email"
                        placeholder="pelda@email.com"
                        value={signInData.email}
                        onChange={(e) => setSignInData({ ...signInData, email: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Jelszó</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signin-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={signInData.password}
                        onChange={(e) => setSignInData({ ...signInData, password: e.target.value })}
                        className="pl-10 pr-10"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Bejelentkezés...' : 'Bejelentkezés'}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="signup" className="space-y-4 mt-6">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Teljes név</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-name"
                        type="text"
                        placeholder="Teljes neved"
                        value={signUpData.displayName}
                        onChange={(e) => setSignUpData({ ...signUpData, displayName: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email cím</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="pelda@email.com"
                        value={signUpData.email}
                        onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Jelszó</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimum 6 karakter"
                        value={signUpData.password}
                        onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                        className="pl-10 pr-10"
                        minLength={6}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm-password">Jelszó megerősítése</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Jelszó ismétlése"
                        value={signUpData.confirmPassword}
                        onChange={(e) => setSignUpData({ ...signUpData, confirmPassword: e.target.value })}
                        className="pl-10 pr-10"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <Eye className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </div>
                    {signUpData.password !== signUpData.confirmPassword && signUpData.confirmPassword && (
                      <p className="text-sm text-destructive">A jelszavak nem egyeznek</p>
                    )}
                  </div>
                  
                  {/* Turnstile CAPTCHA Widget */}
                  {isCaptchaEnabled && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <ShieldCheck className="h-4 w-4" />
                        <span>Bot védelem</span>
                      </div>
                      <TurnstileWidget
                        ref={turnstileRef}
                        onVerify={setCaptchaToken}
                        onError={() => {
                          toast({
                            title: "CAPTCHA hiba",
                            description: "A CAPTCHA ellenőrzés sikertelen. Próbáld újra.",
                            variant: "destructive",
                          });
                        }}
                        onExpire={resetCaptcha}
                        className="flex justify-center"
                      />
                      {isCaptchaVerified && (
                        <p className="text-sm text-primary flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3" /> Ellenőrizve
                        </p>
                      )}
                    </div>
                  )}
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={isLoading || signUpData.password !== signUpData.confirmPassword || (isCaptchaEnabled && !isCaptchaVerified)}
                  >
                    {isLoading ? 'Regisztráció...' : 'Regisztráció'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
            
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">
                    Vagy folytatás ezzel
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full"
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Google
                </Button>
                
                <Button
                  variant="outline"
                  onClick={handleGitHubSignIn}
                  disabled={isLoading}
                  className="w-full"
                >
                  <Github className="mr-2 h-4 w-4" />
                  GitHub
                </Button>
                
                <Button
                  variant="outline"
                  onClick={handleMicrosoftSignIn}
                  disabled={isLoading}
                  className="w-full"
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path fill="#F25022" d="M1 1h10v10H1z"/>
                    <path fill="#00A4EF" d="M1 13h10v10H1z"/>
                    <path fill="#7FBA00" d="M13 1h10v10H13z"/>
                    <path fill="#FFB900" d="M13 13h10v10H13z"/>
                  </svg>
                  Microsoft
                </Button>
                
                <Button
                  variant="outline"
                  onClick={handleAppleSignIn}
                  disabled={isLoading}
                  className="w-full"
                >
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                  </svg>
                  Apple
                </Button>
                </div>
                
                {/* Password-free options */}
                <div className="mt-4 flex flex-col gap-2">
                  <Button 
                    variant="link" 
                    onClick={() => setView('forgot')}
                    className="text-sm text-muted-foreground"
                  >
                    Elfelejtetted a jelszavad?
                  </Button>
                  <Button 
                    variant="link" 
                    onClick={() => setView('magic')}
                    className="text-sm text-muted-foreground"
                  >
                    <Sparkles className="h-3 w-3 mr-1" />
                    Jelszó nélküli bejelentkezés
                  </Button>
                </div>
              </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Auth;