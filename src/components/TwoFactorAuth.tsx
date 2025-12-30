import { useState, useEffect } from "react";
import { Shield, Smartphone, Check, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

interface TwoFactorAuthProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
  userEmail: string;
}

const TwoFactorAuth = ({ isOpen, onClose, onVerified, userEmail }: TwoFactorAuthProps) => {
  const [step, setStep] = useState<"setup" | "verify">("setup");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const [totp, setTotp] = useState<OTPAuth.TOTP | null>(null);
  const { toast } = useToast();

  // Generate TOTP secret and QR code on mount
  useEffect(() => {
    if (isOpen) {
      generateSecret();
    }
  }, [isOpen, userEmail]);

  const generateSecret = async () => {
    try {
      // Generate a random secret
      const secret = new OTPAuth.Secret({ size: 20 });
      
      // Create TOTP instance
      const totpInstance = new OTPAuth.TOTP({
        issuer: "MUZIKA Admin",
        label: userEmail || "admin@muzika.com",
        algorithm: "SHA1",
        digits: 6,
        period: 30,
        secret: secret,
      });
      
      setTotp(totpInstance);
      setSecretKey(secret.base32);
      
      // Generate QR code URL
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

  const handleVerify = () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError("Le code doit contenir 6 chiffres");
      return;
    }

    if (!totp) {
      setError("Erreur de configuration");
      return;
    }

    setIsVerifying(true);
    setError("");

    // Validate the TOTP code
    const delta = totp.validate({ token: verificationCode, window: 1 });
    
    setTimeout(() => {
      if (delta !== null) {
        // Code is valid
        toast({
          title: "Authentification réussie",
          description: "Votre compte est maintenant protégé par 2FA",
        });
        onVerified();
        onClose();
        resetState();
      } else {
        setError("Code invalide. Veuillez réessayer.");
      }
      setIsVerifying(false);
    }, 500);
  };

  const resetState = () => {
    setStep("setup");
    setVerificationCode("");
    setError("");
  };

  const handleClose = () => {
    onClose();
    resetState();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-card border-border text-foreground shadow-xl max-w-[95vw] sm:max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            Authentification à deux facteurs
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {step === "setup" 
              ? "Scannez le code QR avec votre application d'authentification"
              : "Entrez le code de vérification"
            }
          </DialogDescription>
        </DialogHeader>

        {step === "setup" ? (
          <div className="space-y-4 py-4">
            {/* QR Code */}
            <div className="flex flex-col items-center space-y-4">
              <div className="p-4 bg-white rounded-xl shadow-inner">
                {qrCodeUrl ? (
                  <img 
                    src={qrCodeUrl} 
                    alt="QR Code 2FA" 
                    className="w-48 h-48 sm:w-56 sm:h-56"
                  />
                ) : (
                  <div className="w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center bg-muted rounded-lg">
                    <RefreshCw className="w-8 h-8 text-muted-foreground animate-spin" />
                  </div>
                )}
              </div>
              
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  Scannez avec Google Authenticator, Authy ou une autre app TOTP
                </p>
              </div>
            </div>

            {/* Secret Key */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">
                Ou entrez cette clé manuellement :
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  value={secretKey}
                  readOnly
                  className="bg-muted border-border font-mono text-sm"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleCopySecret}
                  className="shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Instructions */}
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
        ) : (
          <div className="space-y-4 py-4">
            {/* Verification Code Input */}
            <div className="space-y-2">
              <Label>Code de vérification (6 chiffres)</Label>
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="000000"
                value={verificationCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setVerificationCode(value);
                  setError("");
                }}
                className={`bg-background border-border text-center text-2xl font-mono tracking-widest h-14 ${error ? 'border-destructive' : ''}`}
              />
              {error && <p className="text-xs text-destructive text-center">{error}</p>}
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Ouvrez votre application d'authentification et entrez le code à 6 chiffres affiché
            </p>
          </div>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {step === "setup" ? (
            <>
              <Button variant="outline" onClick={handleClose} className="w-full sm:w-auto">
                Annuler
              </Button>
              <Button 
                onClick={() => setStep("verify")} 
                className="bg-primary hover:bg-primary/90 w-full sm:w-auto"
                disabled={!qrCodeUrl}
              >
                Suivant
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setStep("setup")} className="w-full sm:w-auto">
                Retour
              </Button>
              <Button 
                onClick={handleVerify} 
                className="bg-primary hover:bg-primary/90 w-full sm:w-auto"
                disabled={isVerifying || verificationCode.length !== 6}
              >
                {isVerifying ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Vérification...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Check className="w-4 h-4" />
                    Vérifier
                  </span>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TwoFactorAuth;
