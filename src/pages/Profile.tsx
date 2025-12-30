import { useState, useRef, useEffect } from "react";
import { 
  User, 
  Mail, 
  Phone, 
  Camera,
  Save,
  Shield,
  Bell,
  Lock,
  Eye,
  EyeOff,
  Smartphone,
  Key,
  Check,
  X,
  Copy,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useAuth } from "@/App";
import { useToast } from "@/hooks/use-toast";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: false,
    twoFactorAuth: localStorage.getItem('user_2fa_enabled') === 'true',
  });
  
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // 2FA States
  const [is2FASetupOpen, setIs2FASetupOpen] = useState(false);
  const [is2FADisableOpen, setIs2FADisableOpen] = useState(false);
  const [twoFAStep, setTwoFAStep] = useState<"setup" | "verify" | "complete">("setup");
  const [otpCode, setOtpCode] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [totp, setTotp] = useState<OTPAuth.TOTP | null>(null);
  const [backupCodes] = useState([
    "A1B2-C3D4",
    "E5F6-G7H8",
    "I9J0-K1L2",
    "M3N4-O5P6",
    "Q7R8-S9T0",
  ]);

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePhone = (phone: string) => {
    const regex = /^\+?[\d\s-]{10,}$/;
    return phone === "" || regex.test(phone);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "Erreur", description: "La taille de l'image ne doit pas dépasser 5MB", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setAvatarPreview(reader.result as string);
        updateProfile({ avatar: reader.result as string });
        toast({ title: "Succès", description: "Photo de profil mise à jour" });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileUpdate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!profileForm.name.trim()) {
      newErrors.name = "Le nom est obligatoire";
    }
    
    if (!profileForm.email.trim()) {
      newErrors.email = "L'email est obligatoire";
    } else if (!validateEmail(profileForm.email)) {
      newErrors.email = "Format d'email invalide";
    }
    
    if (!validatePhone(profileForm.phone)) {
      newErrors.phone = "Format de téléphone invalide";
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      updateProfile({
        name: profileForm.name,
        email: profileForm.email,
        phone: profileForm.phone,
      });
      toast({ title: "Succès", description: "Profil mis à jour avec succès" });
    }
  };

  const handlePasswordChange = () => {
    const newErrors: Record<string, string> = {};
    
    if (!passwordForm.currentPassword) {
      newErrors.currentPassword = "Mot de passe actuel requis";
    }
    
    if (!passwordForm.newPassword) {
      newErrors.newPassword = "Nouveau mot de passe requis";
    } else if (passwordForm.newPassword.length < 6) {
      newErrors.newPassword = "Le mot de passe doit contenir au moins 6 caractères";
    }
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      toast({ title: "Succès", description: "Mot de passe modifié avec succès" });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }
  };

  // Generate TOTP secret and QR code
  const generateSecret = async () => {
    try {
      const secret = new OTPAuth.Secret({ size: 20 });
      
      const totpInstance = new OTPAuth.TOTP({
        issuer: "MUZIKA Admin",
        label: profileForm.email || user?.email || "admin@muzika.com",
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: secret,
      });
      
      setTotp(totpInstance);
      setSecretKey(secret.base32);
      
      const otpAuthUrl = totpInstance.toString();
      const qrDataUrl = await QRCode.toDataURL(otpAuthUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#ffffff",
        },
      });
      
      setQrCodeUrl(qrDataUrl);
    } catch (err) {
      console.error("Error generating TOTP:", err);
      toast({
        title: "Erreur",
        description: "Impossible de générer le code QR",
        variant: "destructive",
      });
    }
  };

  const handle2FAToggle = (checked: boolean) => {
    if (checked) {
      // Open setup dialog
      setIs2FASetupOpen(true);
      setTwoFAStep("setup");
      generateSecret();
    } else {
      // Open disable dialog
      setIs2FADisableOpen(true);
      setOtpCode("");
    }
  };

  const handleCopySecret = async () => {
    try {
      await navigator.clipboard.writeText(secretKey);
      toast({
        title: "Copié",
        description: "Clé secrète copiée dans le presse-papiers",
      });
    } catch (err) {
      toast({
        title: "Erreur",
        description: "Impossible de copier la clé",
        variant: "destructive",
      });
    }
  };

  const handleVerify2FA = () => {
    if (otpCode.length !== 6) {
      toast({ title: "Erreur", description: "Le code doit contenir 6 chiffres", variant: "destructive" });
      return;
    }

    if (!totp) {
      toast({ title: "Erreur", description: "Erreur de configuration", variant: "destructive" });
      return;
    }

    // Validate the TOTP code
    const delta = totp.validate({ token: otpCode, window: 1 });
    
    if (delta !== null) {
      // Code is valid
      setTwoFAStep("complete");
      toast({ title: "Succès", description: "Code vérifié avec succès" });
    } else {
      toast({ title: "Erreur", description: "Code invalide. Veuillez réessayer.", variant: "destructive" });
    }
  };

  const complete2FASetup = () => {
    setSettings({ ...settings, twoFactorAuth: true });
    localStorage.setItem('user_2fa_enabled', 'true');
    setIs2FASetupOpen(false);
    setOtpCode("");
    setTwoFAStep("setup");
    toast({ title: "Succès", description: "Authentification à deux facteurs activée" });
  };

  const disable2FA = () => {
    if (otpCode.length !== 6) {
      toast({ title: "Erreur", description: "Le code doit contenir 6 chiffres", variant: "destructive" });
      return;
    }
    
    // In a real app, verify the code with backend
    // For demo, accept any 6-digit code
    setSettings({ ...settings, twoFactorAuth: false });
    localStorage.setItem('user_2fa_enabled', 'false');
    setIs2FADisableOpen(false);
    setOtpCode("");
    toast({ title: "Succès", description: "Authentification à deux facteurs désactivée" });
  };

  return (
    <div className="space-y-6 animate-fade-in w-full overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Mon Profil</h1>
        <p className="text-muted-foreground mt-1">Gérez vos informations personnelles et vos paramètres</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="w-full sm:w-auto grid grid-cols-3 sm:flex bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="profile" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs sm:text-sm">
            <User className="w-4 h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Profil</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs sm:text-sm">
            <Shield className="w-4 h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Sécurité</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs sm:text-sm">
            <Bell className="w-4 h-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Avatar Section */}
            <Card className="lg:col-span-1 bg-card border-border shadow-sm">
              <CardContent className="p-6 flex flex-col items-center">
                <div className="relative group">
                  <Avatar className="w-32 h-32 sm:w-40 sm:h-40 shadow-xl border-4 border-primary/20">
                    {avatarPreview || user?.avatar ? (
                      <AvatarImage src={avatarPreview || user?.avatar} alt="Profile" />
                    ) : (
                      <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-4xl sm:text-5xl font-bold">
                        {profileForm.name?.charAt(0).toUpperCase() || "A"}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <button
                    onClick={handleAvatarClick}
                    className="absolute bottom-2 right-2 p-2 sm:p-3 bg-primary rounded-full text-primary-foreground shadow-lg hover:bg-primary/90 transition-all group-hover:scale-110"
                  >
                    <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
                <h3 className="mt-4 text-lg sm:text-xl font-semibold text-foreground text-center">{profileForm.name || "Admin"}</h3>
                <p className="text-muted-foreground text-sm text-center">{user?.role || "Administrateur"}</p>
                <p className="text-muted-foreground text-xs mt-1 text-center">{profileForm.email}</p>
                
                {settings.twoFactorAuth && (
                  <div className="mt-4 flex items-center gap-2 text-success">
                    <Shield className="w-4 h-4" />
                    <span className="text-sm">2FA Activé</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Profile Form */}
            <Card className="lg:col-span-2 bg-card border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-foreground">Informations personnelles</CardTitle>
                <CardDescription className="text-muted-foreground">
                  Mettez à jour vos informations de profil
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-foreground">Nom complet *</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        value={profileForm.name}
                        onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                        placeholder="Votre nom"
                        className={`pl-10 bg-background border-border ${errors.name ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-foreground">Email *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        placeholder="email@example.com"
                        className={`pl-10 bg-background border-border ${errors.email ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Téléphone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="+243 XXX XXX XXX"
                      className={`pl-10 bg-background border-border ${errors.phone ? 'border-destructive' : ''}`}
                    />
                  </div>
                  {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
                </div>
                <Button 
                  onClick={handleProfileUpdate} 
                  className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Enregistrer les modifications
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="mt-6 space-y-6">
          {/* 2FA Section */}
          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-foreground flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Authentification à deux facteurs (2FA)
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Sécurisez votre compte avec une couche de protection supplémentaire
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/30 border border-border">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${settings.twoFactorAuth ? 'bg-success/10' : 'bg-muted'}`}>
                    <Smartphone className={`w-5 h-5 ${settings.twoFactorAuth ? 'text-success' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Application d'authentification</h4>
                    <p className="text-sm text-muted-foreground">
                      Utilisez Google Authenticator ou une application similaire
                    </p>
                    {settings.twoFactorAuth && (
                      <p className="text-xs text-success mt-1 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Activé
                      </p>
                    )}
                  </div>
                </div>
                <Switch
                  checked={settings.twoFactorAuth}
                  onCheckedChange={handle2FAToggle}
                />
              </div>
              
              {settings.twoFactorAuth && (
                <div className="p-4 rounded-xl bg-warning/10 border border-warning/20">
                  <div className="flex items-start gap-3">
                    <Key className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-foreground">Codes de secours</h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        Conservez ces codes en lieu sûr. Ils vous permettront d'accéder à votre compte si vous perdez votre téléphone.
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {backupCodes.map((code, index) => (
                          <code key={index} className="px-2 py-1 bg-background rounded text-xs font-mono text-foreground">
                            {code}
                          </code>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Password Change */}
          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-foreground">Changer le mot de passe</CardTitle>
              <CardDescription className="text-muted-foreground">
                Assurez-vous d'utiliser un mot de passe fort
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-5">
              <div className="space-y-2">
                <Label className="text-foreground">Mot de passe actuel</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showPassword.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    placeholder="••••••••"
                    className={`pl-10 pr-10 bg-background border-border ${errors.currentPassword ? 'border-destructive' : ''}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                    onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                  >
                    {showPassword.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                {errors.currentPassword && <p className="text-xs text-destructive">{errors.currentPassword}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-foreground">Nouveau mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type={showPassword.new ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="••••••••"
                      className={`pl-10 pr-10 bg-background border-border ${errors.newPassword ? 'border-destructive' : ''}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                    >
                      {showPassword.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword}</p>}
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Confirmer le mot de passe</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type={showPassword.confirm ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      className={`pl-10 pr-10 bg-background border-border ${errors.confirmPassword ? 'border-destructive' : ''}`}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                    >
                      {showPassword.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
                </div>
              </div>
              <Button 
                onClick={handlePasswordChange} 
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
              >
                <Lock className="w-4 h-4 mr-2" />
                Modifier le mot de passe
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="mt-6">
          <Card className="bg-card border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-foreground">Préférences de notification</CardTitle>
              <CardDescription className="text-muted-foreground">
                Gérez comment vous souhaitez être notifié
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Notifications par email</h4>
                    <p className="text-sm text-muted-foreground">Recevez des mises à jour par email</p>
                  </div>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) => setSettings({ ...settings, emailNotifications: checked })}
                />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Bell className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Notifications push</h4>
                    <p className="text-sm text-muted-foreground">Recevez des notifications en temps réel</p>
                  </div>
                </div>
                <Switch
                  checked={settings.pushNotifications}
                  onCheckedChange={(checked) => setSettings({ ...settings, pushNotifications: checked })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 2FA Setup Dialog */}
      <Dialog open={is2FASetupOpen} onOpenChange={(open) => {
        if (!open) {
          setIs2FASetupOpen(false);
          setTwoFAStep("setup");
          setOtpCode("");
        }
      }}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              {twoFAStep === "complete" ? "2FA Activé" : "Configurer l'authentification 2FA"}
            </DialogTitle>
            <DialogDescription>
              {twoFAStep === "setup" && "Scannez le code QR avec votre application d'authentification"}
              {twoFAStep === "verify" && "Entrez le code de vérification pour confirmer"}
              {twoFAStep === "complete" && "L'authentification à deux facteurs est maintenant active"}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh]">
            {twoFAStep === "setup" && (
              <div className="space-y-4 py-4">
                <div className="flex flex-col items-center space-y-4">
                  <div className="p-4 bg-white rounded-xl shadow-inner">
                    {qrCodeUrl ? (
                      <img src={qrCodeUrl} alt="QR Code 2FA" className="w-48 h-48" />
                    ) : (
                      <div className="w-48 h-48 flex items-center justify-center bg-muted rounded-lg">
                        <RefreshCw className="w-8 h-8 text-muted-foreground animate-spin" />
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    Scannez avec Google Authenticator, Authy ou une autre app TOTP
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Ou entrez cette clé manuellement :</Label>
                  <div className="flex items-center gap-2">
                    <Input value={secretKey} readOnly className="bg-muted border-border font-mono text-sm" />
                    <Button variant="outline" size="icon" onClick={handleCopySecret}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Smartphone className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p><strong>1.</strong> Téléchargez Google Authenticator sur votre téléphone</p>
                      <p><strong>2.</strong> Scannez le code QR ou entrez la clé manuellement</p>
                      <p><strong>3.</strong> Cliquez sur "Suivant" pour vérifier le code</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {twoFAStep === "verify" && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Code de vérification (6 chiffres)</Label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="bg-background border-border text-center text-2xl font-mono tracking-widest h-14"
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Ouvrez votre application d'authentification et entrez le code à 6 chiffres
                </p>
              </div>
            )}

            {twoFAStep === "complete" && (
              <div className="space-y-4 py-4">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
                    <Check className="w-8 h-8 text-success" />
                  </div>
                  <p className="text-center text-muted-foreground">
                    Votre compte est maintenant protégé par l'authentification à deux facteurs.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-warning/10 border border-warning/20">
                  <div className="flex items-start gap-3">
                    <Key className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-foreground text-sm">Codes de secours</h4>
                      <p className="text-xs text-muted-foreground mb-2">
                        Conservez ces codes en lieu sûr
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {backupCodes.map((code, index) => (
                          <code key={index} className="px-2 py-1 bg-background rounded text-xs font-mono text-foreground">
                            {code}
                          </code>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            {twoFAStep === "setup" && (
              <>
                <Button variant="outline" onClick={() => setIs2FASetupOpen(false)} className="w-full sm:w-auto">
                  Annuler
                </Button>
                <Button onClick={() => setTwoFAStep("verify")} disabled={!qrCodeUrl} className="w-full sm:w-auto">
                  Suivant
                </Button>
              </>
            )}
            {twoFAStep === "verify" && (
              <>
                <Button variant="outline" onClick={() => setTwoFAStep("setup")} className="w-full sm:w-auto">
                  Retour
                </Button>
                <Button onClick={handleVerify2FA} disabled={otpCode.length !== 6} className="w-full sm:w-auto">
                  <Check className="w-4 h-4 mr-2" />
                  Vérifier
                </Button>
              </>
            )}
            {twoFAStep === "complete" && (
              <Button onClick={complete2FASetup} className="w-full sm:w-auto">
                Terminer
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2FA Disable Dialog */}
      <Dialog open={is2FADisableOpen} onOpenChange={setIs2FADisableOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-destructive" />
              Désactiver l'authentification 2FA
            </DialogTitle>
            <DialogDescription>
              Entrez un code de votre application d'authentification pour confirmer la désactivation
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Code de vérification (6 chiffres)</Label>
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="000000"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="bg-background border-border text-center text-2xl font-mono tracking-widest h-14"
              />
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Entrez le code à 6 chiffres de votre application d'authentification
            </p>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIs2FADisableOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button variant="destructive" onClick={disable2FA} disabled={otpCode.length !== 6} className="w-full sm:w-auto">
              <X className="w-4 h-4 mr-2" />
              Désactiver 2FA
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;
