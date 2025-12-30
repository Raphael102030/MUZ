import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Disc3, Mail, Lock, Eye, EyeOff, LogIn, User, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/App";
import { useToast } from "@/hooks/use-toast";
import TwoFactorAuth from "@/components/TwoFactorAuth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [show2FA, setShow2FA] = useState(false);
  const [pendingCredentials, setPendingCredentials] = useState<{email: string; password: string; name: string} | null>(null);
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePassword = (password: string) => {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasMinLength = password.length >= 8;
    return { hasUpperCase, hasLowerCase, hasSpecialChar, hasMinLength };
  };

  const passwordValidation = validatePassword(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!email) {
      newErrors.email = "L'email est obligatoire";
    } else if (!validateEmail(email)) {
      newErrors.email = "Format d'email invalide";
    }

    if (!password) {
      newErrors.password = "Le mot de passe est obligatoire";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsLoading(true);

    // Simulate checking if user has 2FA enabled
    // In a real app, this would be checked from the backend/user settings
    const has2FAEnabled = localStorage.getItem('user_2fa_enabled') === 'true';

    setTimeout(() => {
      setIsLoading(false);
      
      if (has2FAEnabled) {
        // Show 2FA verification
        setPendingCredentials({ email, password, name });
        setShow2FA(true);
      } else {
        // Direct login without 2FA
        performLogin(email, password, name);
      }
    }, 800);
  };

  const performLogin = (loginEmail: string, loginPassword: string, loginName: string) => {
    const success = login(loginEmail, loginPassword, loginName || undefined);
    if (success) {
      toast({
        title: "Connexion réussie",
        description: `Bienvenue ${loginName || loginEmail.split('@')[0]} sur MUZIKA Admin`,
      });
      navigate("/dashboard");
    } else {
      toast({
        title: "Erreur",
        description: "Identifiants incorrects",
        variant: "destructive",
      });
    }
  };

  const handle2FAVerified = () => {
    if (pendingCredentials) {
      performLogin(pendingCredentials.email, pendingCredentials.password, pendingCredentials.name);
    }
    setPendingCredentials(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-4 overflow-auto">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl hidden lg:block" />
      </div>

      {/* Desktop decorative cards */}
      <div className="hidden xl:block absolute left-20 top-1/3 w-56 h-40 bg-card/60 backdrop-blur-sm rounded-2xl border border-border shadow-2xl rotate-[-8deg] p-5">
        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
          <Disc3 className="w-6 h-6 text-primary" />
        </div>
        <div className="h-2.5 w-3/4 bg-muted rounded-full mb-2.5" />
        <div className="h-2.5 w-1/2 bg-muted rounded-full" />
      </div>
      <div className="hidden xl:block absolute right-20 bottom-1/3 w-56 h-40 bg-card/60 backdrop-blur-sm rounded-2xl border border-border shadow-2xl rotate-[8deg] p-5">
        <div className="flex gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-accent/20" />
          <div className="w-10 h-10 rounded-lg bg-primary/20" />
          <div className="w-10 h-10 rounded-lg bg-success/20" />
        </div>
        <div className="h-2.5 w-full bg-muted rounded-full mb-2.5" />
        <div className="h-2.5 w-2/3 bg-muted rounded-full" />
      </div>
      <div className="hidden xl:block absolute left-40 bottom-1/4 w-48 h-32 bg-card/40 backdrop-blur-sm rounded-2xl border border-border shadow-xl rotate-[12deg] p-4">
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="h-6 rounded bg-primary/10" />
          <div className="h-6 rounded bg-accent/10" />
          <div className="h-6 rounded bg-success/10" />
        </div>
        <div className="h-2 w-full bg-muted/50 rounded-full" />
      </div>
      
      <Card className="w-full max-w-lg relative z-10 bg-card/95 backdrop-blur-xl border-border shadow-2xl animate-scale-in mx-4 sm:mx-0 my-8">
        <CardHeader className="text-center space-y-4 pb-2">
          <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-xl icon-container">
            <Disc3 className="w-8 h-8 sm:w-10 sm:h-10 text-primary-foreground" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl sm:text-3xl font-bold text-foreground">MUZIKA</CardTitle>
            <CardDescription className="text-muted-foreground text-sm sm:text-base">
              Connectez-vous à votre espace administrateur
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="pt-4 pb-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground text-sm font-medium">Nom (optionnel)</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Votre nom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 bg-background border-border text-foreground placeholder:text-muted-foreground shadow-sm h-12"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground text-sm font-medium">Email *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@muzika.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`pl-10 bg-background border-border text-foreground placeholder:text-muted-foreground shadow-sm h-12 ${errors.email ? 'border-destructive' : ''}`}
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground text-sm font-medium">Mot de passe *</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`pl-10 pr-10 bg-background border-border text-foreground placeholder:text-muted-foreground shadow-sm h-12 ${errors.password ? 'border-destructive' : ''}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
              
              {/* Password strength indicators */}
              {password && (
                <div className="grid grid-cols-2 gap-2 mt-3 p-3 bg-muted/30 rounded-lg">
                  <div className={`flex items-center gap-2 text-xs ${passwordValidation.hasMinLength ? 'text-success' : 'text-muted-foreground'}`}>
                    {passwordValidation.hasMinLength ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    8+ caractères
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${passwordValidation.hasUpperCase ? 'text-success' : 'text-muted-foreground'}`}>
                    {passwordValidation.hasUpperCase ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    Majuscule (A-Z)
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${passwordValidation.hasLowerCase ? 'text-success' : 'text-muted-foreground'}`}>
                    {passwordValidation.hasLowerCase ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    Minuscule (a-z)
                  </div>
                  <div className={`flex items-center gap-2 text-xs ${passwordValidation.hasSpecialChar ? 'text-success' : 'text-muted-foreground'}`}>
                    {passwordValidation.hasSpecialChar ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                    Caractère spécial
                  </div>
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg shadow-primary/25 h-12 text-sm sm:text-base"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Connexion...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LogIn className="w-4 h-4" />
                  Se connecter
                </span>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Pas encore de compte ?{" "}
              <Link to="/signup" className="text-primary hover:underline font-medium">
                Créer un compte
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 2FA Dialog - Only shown if 2FA is enabled in profile */}
      <TwoFactorAuth
        isOpen={show2FA}
        onClose={() => {
          setShow2FA(false);
          setPendingCredentials(null);
        }}
        onVerified={handle2FAVerified}
        userEmail={email}
      />
    </div>
  );
};

export default Login;
