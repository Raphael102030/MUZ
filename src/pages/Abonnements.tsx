import { useState } from "react";
import { 
  CreditCard, 
  Users, 
  Edit, 
  Check,
  Smartphone,
  DollarSign,
  Music,
  Trash2,
  ChevronsUpDown,
  Clock,
  Mail,
  Send,
  Video,
  Crown,
  Star,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface SubscriptionPlan {
  id: number;
  name: string;
  price: number;
  audioLimit: number;
  videoLimit: number;
  description: string;
  subscribers: number;
  canSetCustomPrice: boolean;
  icon: React.ReactNode;
}

interface PaymentRecord {
  id: number;
  artist: string;
  amount: string;
  method: string;
  phone: string;
  date: string;
  status: "completed" | "pending" | "failed";
}

interface ArtistSubscription {
  id: number;
  name: string;
  subscriptionAmount: number | null;
  purchaseDate: string | null;
  expirationDate: string | null;
  daysRemaining: number | null;
  totalRevenue: number;
  availableBalance: number;
  songsSold: number;
  audioPublished: number;
  videoPublished: number;
  customSongPrice: number | null;
  lastPayment: string;
}

const initialPlans: SubscriptionPlan[] = [
  { id: 1, name: "Basic", price: 15000, audioLimit: 2, videoLimit: 0, description: "2 audios uniquement, pas de vidéos", subscribers: 45, canSetCustomPrice: false, icon: <Zap className="w-5 h-5" /> },
  { id: 2, name: "Standard", price: 25000, audioLimit: 3, videoLimit: 2, description: "3 audios + 2 clips vidéo", subscribers: 82, canSetCustomPrice: false, icon: <Star className="w-5 h-5" /> },
  { id: 3, name: "Premium", price: 50000, audioLimit: -1, videoLimit: -1, description: "Illimité + prix personnalisé", subscribers: 59, canSetCustomPrice: true, icon: <Crown className="w-5 h-5" /> },
];

// Calculate dates
const getExpirationDate = (purchaseDate: string | null): string | null => {
  if (!purchaseDate) return null;
  const date = new Date(purchaseDate);
  date.setDate(date.getDate() + 30);
  return date.toISOString().split('T')[0];
};

const getDaysRemaining = (expirationDate: string | null): number | null => {
  if (!expirationDate) return null;
  const today = new Date();
  const expDate = new Date(expirationDate);
  const diffTime = expDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

// Artistes avec des dates d'expiration proches pour simulation
const today = new Date();
const get5DaysFromNow = () => {
  const d = new Date(today);
  d.setDate(d.getDate() + 5);
  return d.toISOString().split('T')[0];
};
const get10DaysFromNow = () => {
  const d = new Date(today);
  d.setDate(d.getDate() + 10);
  return d.toISOString().split('T')[0];
};
const get12DaysFromNow = () => {
  const d = new Date(today);
  d.setDate(d.getDate() + 12);
  return d.toISOString().split('T')[0];
};
const get3DaysFromNow = () => {
  const d = new Date(today);
  d.setDate(d.getDate() + 3);
  return d.toISOString().split('T')[0];
};

const initialArtists: ArtistSubscription[] = [
  { 
    id: 1, name: "DJ Fally", subscriptionAmount: 25000, purchaseDate: "2024-12-15", 
    expirationDate: get5DaysFromNow(), daysRemaining: 5,
    totalRevenue: 125000, availableBalance: 125000, songsSold: 156, audioPublished: 2, videoPublished: 1, customSongPrice: null, lastPayment: "2024-01-10" 
  },
  { 
    id: 2, name: "Koffi Olomide", subscriptionAmount: 50000, purchaseDate: "2024-12-20", 
    expirationDate: getExpirationDate("2024-12-20"), daysRemaining: getDaysRemaining(getExpirationDate("2024-12-20")),
    totalRevenue: 850000, availableBalance: 850000, songsSold: 892, audioPublished: 15, videoPublished: 8, customSongPrice: 500, lastPayment: "2024-01-05" 
  },
  { 
    id: 3, name: "Gaz Mawete", subscriptionAmount: 15000, purchaseDate: "2024-12-25", 
    expirationDate: get10DaysFromNow(), daysRemaining: 10,
    totalRevenue: 210000, availableBalance: 210000, songsSold: 234, audioPublished: 2, videoPublished: 0, customSongPrice: null, lastPayment: "2024-01-08" 
  },
  { 
    id: 4, name: "Ferre Gola", subscriptionAmount: 50000, purchaseDate: "2024-12-10", 
    expirationDate: get3DaysFromNow(), daysRemaining: 3,
    totalRevenue: 1200000, availableBalance: 1200000, songsSold: 1456, audioPublished: 25, videoPublished: 12, customSongPrice: 750, lastPayment: "2024-01-12" 
  },
  { 
    id: 5, name: "Innoss'B", subscriptionAmount: null, purchaseDate: null, 
    expirationDate: null, daysRemaining: null,
    totalRevenue: 65000, availableBalance: 65000, songsSold: 78, audioPublished: 0, videoPublished: 0, customSongPrice: null, lastPayment: "2024-01-02" 
  },
  { 
    id: 6, name: "Héritier Watanabe", subscriptionAmount: 25000, purchaseDate: "2024-12-18", 
    expirationDate: get12DaysFromNow(), daysRemaining: 12,
    totalRevenue: 420000, availableBalance: 420000, songsSold: 520, audioPublished: 3, videoPublished: 2, customSongPrice: null, lastPayment: "2024-01-09" 
  },
  { 
    id: 7, name: "Tayc", subscriptionAmount: null, purchaseDate: null, 
    expirationDate: null, daysRemaining: null,
    totalRevenue: 180000, availableBalance: 180000, songsSold: 210, audioPublished: 0, videoPublished: 0, customSongPrice: null, lastPayment: "2024-01-07" 
  },
  { 
    id: 8, name: "Dadju", subscriptionAmount: null, purchaseDate: null, 
    expirationDate: null, daysRemaining: null,
    totalRevenue: 350000, availableBalance: 350000, songsSold: 430, audioPublished: 0, videoPublished: 0, customSongPrice: null, lastPayment: "2024-01-11" 
  },
  { 
    id: 9, name: "Fally Ipupa", subscriptionAmount: 50000, purchaseDate: "2024-12-05", 
    expirationDate: getExpirationDate("2024-12-05"), daysRemaining: getDaysRemaining(getExpirationDate("2024-12-05")),
    totalRevenue: 1500000, availableBalance: 1500000, songsSold: 1890, audioPublished: 30, videoPublished: 15, customSongPrice: 1000, lastPayment: "2024-01-13" 
  },
  { 
    id: 10, name: "Werrason", subscriptionAmount: 25000, purchaseDate: "2024-12-22", 
    expirationDate: getExpirationDate("2024-12-22"), daysRemaining: getDaysRemaining(getExpirationDate("2024-12-22")),
    totalRevenue: 980000, availableBalance: 980000, songsSold: 1120, audioPublished: 3, videoPublished: 1, customSongPrice: null, lastPayment: "2024-01-06" 
  },
];

const initialPaymentHistory: PaymentRecord[] = [
  { id: 1, artist: "DJ Fally", amount: "25 000 FC", method: "Orange Money", phone: "+243 123 456 789", date: "2024-01-15", status: "completed" },
  { id: 2, artist: "Koffi Olomide", amount: "50 000 FC", method: "M-Pesa", phone: "+243 987 654 321", date: "2024-01-14", status: "completed" },
  { id: 3, artist: "Gaz Mawete", amount: "15 000 FC", method: "Orange Money", phone: "+243 444 789 012", date: "2024-01-13", status: "pending" },
  { id: 4, artist: "Ferre Gola", amount: "80 000 FC", method: "M-Pesa", phone: "+243 777 901 234", date: "2024-01-12", status: "completed" },
  { id: 5, artist: "Innoss'B", amount: "10 000 FC", method: "Orange Money", phone: "+243 555 123 456", date: "2024-01-11", status: "failed" },
];

const Abonnements = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>(initialPlans);
  const [artists, setArtists] = useState<ArtistSubscription[]>(initialArtists);
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>(initialPaymentHistory);
  const [isEditPlanOpen, setIsEditPlanOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<ArtistSubscription | null>(null);
  const [selectedArtistForMessage, setSelectedArtistForMessage] = useState<ArtistSubscription | null>(null);
  const [artistOpen, setArtistOpen] = useState(false);
  const [messageArtistOpen, setMessageArtistOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [editForm, setEditForm] = useState({ price: 0, audioLimit: 0, videoLimit: 0 });
  const [expirationMessage, setExpirationMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Get artists expiring in 15 days or less
  const artistsExpiringSoon = artists.filter(a => 
    a.daysRemaining !== null && a.daysRemaining > 0 && a.daysRemaining <= 15
  );

  const validatePhone = (phone: string) => {
    const regex = /^\+?[\d\s-]{10,}$/;
    return regex.test(phone);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CD', { style: 'decimal' }).format(amount) + ' FC';
  };

  const handleEditPlan = () => {
    if (!selectedPlan) return;
    if (editForm.price <= 0) {
      toast({ title: "Erreur", description: "Le prix doit être supérieur à 0", variant: "destructive" });
      return;
    }
    setPlans(plans.map(p => 
      p.id === selectedPlan.id 
        ? { ...p, price: editForm.price, audioLimit: editForm.audioLimit, videoLimit: editForm.videoLimit }
        : p
    ));
    setIsEditPlanOpen(false);
    toast({ title: "Succès", description: "Tranche modifiée avec succès" });
  };

  const openEditPlan = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setEditForm({ price: plan.price, audioLimit: plan.audioLimit, videoLimit: plan.videoLimit });
    setIsEditPlanOpen(true);
  };

  const handlePayment = () => {
    const newErrors: Record<string, string> = {};
    
    if (!selectedArtist) {
      newErrors.artist = "Veuillez sélectionner un artiste";
    }
    if (!paymentMethod) {
      newErrors.method = "Veuillez choisir un moyen de paiement";
    }
    if (!phoneNumber) {
      newErrors.phone = "Le numéro de téléphone est obligatoire";
    } else if (!validatePhone(phoneNumber)) {
      newErrors.phone = "Format de téléphone invalide (ex: +243 XXX XXX XXX)";
    }
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      newErrors.amount = "Le montant doit être supérieur à 0";
    } else if (selectedArtist && parseFloat(paymentAmount) > selectedArtist.availableBalance) {
      newErrors.amount = `Montant supérieur au solde disponible (${formatCurrency(selectedArtist.availableBalance)})`;
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;
    
    const amount = parseFloat(paymentAmount);
    
    // Update artist balance
    setArtists(artists.map(a => 
      a.id === selectedArtist!.id 
        ? { ...a, availableBalance: a.availableBalance - amount, lastPayment: new Date().toISOString().split('T')[0] }
        : a
    ));
    
    // Add payment record
    const newPayment: PaymentRecord = {
      id: Date.now(),
      artist: selectedArtist!.name,
      amount: formatCurrency(amount),
      method: paymentMethod === "orange" ? "Orange Money" : "M-Pesa",
      phone: phoneNumber,
      date: new Date().toISOString().split('T')[0],
      status: "pending"
    };
    setPaymentHistory([newPayment, ...paymentHistory]);
    
    toast({ 
      title: "Paiement initié", 
      description: `Paiement de ${formatCurrency(amount)} envoyé à ${selectedArtist!.name} via ${paymentMethod === "orange" ? "Orange Money" : "M-Pesa"}` 
    });
    
    setIsPaymentDialogOpen(false);
    setSelectedArtist(null);
    setPaymentMethod("");
    setPhoneNumber("");
    setPaymentAmount("");
    setErrors({});
  };

  const handleDeletePayment = (id: number) => {
    setPaymentHistory(paymentHistory.filter(p => p.id !== id));
    toast({ title: "Succès", description: "Paiement supprimé" });
  };

  const openPaymentDialog = () => {
    setSelectedArtist(null);
    setPaymentMethod("");
    setPhoneNumber("");
    setPaymentAmount("");
    setErrors({});
    setIsPaymentDialogOpen(true);
  };

  const handleArtistSelect = (artist: ArtistSubscription) => {
    setSelectedArtist(artist);
    setPaymentAmount("");
    setArtistOpen(false);
    setErrors({});
  };

  const handleSendMessage = () => {
    if (!selectedArtistForMessage) {
      toast({ title: "Erreur", description: "Veuillez sélectionner un artiste", variant: "destructive" });
      return;
    }
    if (!expirationMessage.trim()) {
      toast({ title: "Erreur", description: "Le message ne peut pas être vide", variant: "destructive" });
      return;
    }
    toast({ 
      title: "Message envoyé", 
      description: `Message d'expiration envoyé à ${selectedArtistForMessage.name}` 
    });
    setExpirationMessage("");
    setSelectedArtistForMessage(null);
  };

  const getStatusBadge = (status: PaymentRecord["status"]) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-success/10 text-success border-success/20 text-xs">Complété</Badge>;
      case "pending":
        return <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">En attente</Badge>;
      case "failed":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">Échoué</Badge>;
    }
  };

  const getDaysRemainingBadge = (days: number | null) => {
    if (days === null) return <span className="text-muted-foreground text-sm">-</span>;
    if (days === 0) return <span className="text-destructive font-medium text-sm">Expiré</span>;
    if (days <= 7) return <span className="text-destructive font-medium text-sm">{days} jours</span>;
    if (days <= 15) return <span className="text-warning font-medium text-sm">{days} jours</span>;
    return <span className="text-success font-medium text-sm">{days} jours</span>;
  };

  // Get plan info for an artist based on subscription amount
  const getPlanForAmount = (amount: number | null) => {
    if (!amount) return null;
    return plans.find(p => p.price === amount) || null;
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in w-full overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Gestion des Abonnements</h1>
        <p className="text-muted-foreground text-sm mt-1">Gérez les tranches d'abonnement et les paiements</p>
      </div>

      {/* Subscription Plans */}
      <div>
        <h2 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4">Tranches d'abonnement</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {plans.map((plan) => (
            <Card key={plan.id} className="bg-card border-border shadow-sm card-hover relative overflow-hidden">
              {plan.name === "Premium" && (
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs px-2 sm:px-3 py-1 rounded-bl-lg font-medium">
                  Populaire
                </div>
              )}
              <CardHeader className="pb-2 sm:pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${plan.name === "Premium" ? "bg-primary/10 text-primary" : plan.name === "Standard" ? "bg-accent/10 text-accent" : "bg-muted text-muted-foreground"}`}>
                      {plan.icon}
                    </div>
                    <CardTitle className="text-foreground text-base sm:text-lg">{plan.name}</CardTitle>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-foreground h-8 w-8"
                    onClick={() => openEditPlan(plan)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
                <CardDescription className="text-muted-foreground text-xs sm:text-sm">{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3">
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">{formatCurrency(plan.price)}</span>
                  <span className="text-muted-foreground text-xs sm:text-sm">/mois</span>
                </div>
                <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Music className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                    <span>{plan.audioLimit === -1 ? "Audios illimités" : `${plan.audioLimit} audios`}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary flex-shrink-0" />
                    <span>{plan.videoLimit === -1 ? "Vidéos illimitées" : plan.videoLimit === 0 ? "Pas de vidéo" : `${plan.videoLimit} vidéos`}</span>
                  </div>
                  {plan.canSetCustomPrice && (
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-success flex-shrink-0" />
                      <span className="text-success">Prix personnalisé</span>
                    </div>
                  )}
                </div>
                <div className="pt-2 sm:pt-3 border-t border-border">
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
                    <span className="text-xs sm:text-sm text-muted-foreground">{plan.subscribers} abonnés</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Artists Subscription Table */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-foreground text-base sm:text-lg">Abonnements des Artistes</CardTitle>
          <CardDescription className="text-muted-foreground text-xs sm:text-sm">
            Suivi des abonnements actifs et dates d'expiration
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          <ScrollArea className="w-full">
            <div className="min-w-[700px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Artiste</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Abonnement</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Publié</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Prix chanson</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Date d'achat</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Expiration</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Jours restants</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Revenus</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {artists.map((artist) => {
                    const plan = getPlanForAmount(artist.subscriptionAmount);
                    return (
                      <TableRow key={artist.id} className="border-border">
                        <TableCell className="font-medium text-foreground text-sm py-2 sm:py-4">{artist.name}</TableCell>
                        <TableCell className="text-foreground text-sm">
                          {artist.subscriptionAmount ? formatCurrency(artist.subscriptionAmount) : "-"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {artist.subscriptionAmount ? (
                            <div className="flex flex-col gap-0.5">
                              <span className={artist.audioPublished >= (plan?.audioLimit || 0) && plan?.audioLimit !== -1 ? "text-destructive" : "text-foreground"}>
                                <Music className="w-3 h-3 inline mr-1" />{artist.audioPublished}/{plan?.audioLimit === -1 ? "∞" : plan?.audioLimit}
                              </span>
                              <span className={artist.videoPublished >= (plan?.videoLimit || 0) && plan?.videoLimit !== -1 ? "text-destructive" : "text-foreground"}>
                                <Video className="w-3 h-3 inline mr-1" />{artist.videoPublished}/{plan?.videoLimit === -1 ? "∞" : plan?.videoLimit}
                              </span>
                            </div>
                          ) : "-"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {artist.customSongPrice ? (
                            <Badge className="bg-success/10 text-success">{artist.customSongPrice} FC</Badge>
                          ) : artist.subscriptionAmount === 50000 ? (
                            <Badge className="bg-muted text-muted-foreground">À définir</Badge>
                          ) : "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {artist.purchaseDate ? new Date(artist.purchaseDate).toLocaleDateString('fr-FR') : "-"}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {artist.expirationDate ? new Date(artist.expirationDate).toLocaleDateString('fr-FR') : "-"}
                        </TableCell>
                        <TableCell>{getDaysRemainingBadge(artist.daysRemaining)}</TableCell>
                        <TableCell className="text-success font-medium text-sm">{formatCurrency(artist.totalRevenue)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Admin Message Section - New Design */}
      <Card className="bg-gradient-to-br from-primary/5 via-transparent to-accent/5 border-border shadow-md">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-foreground text-base sm:text-lg">Centre de Messages</CardTitle>
              <CardDescription className="text-muted-foreground text-xs sm:text-sm">
                Envoyez des rappels aux artistes dont l'abonnement expire bientôt
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {artistsExpiringSoon.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Liste des artistes expiring */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Artistes à notifier ({artistsExpiringSoon.length})</Label>
                <ScrollArea className="h-[280px] rounded-lg border border-border bg-background/50">
                  <div className="p-2 space-y-2">
                    {artistsExpiringSoon.map((artist) => (
                      <div 
                        key={artist.id}
                        onClick={() => {
                          setSelectedArtistForMessage(artist);
                          setExpirationMessage(`Salut ${artist.name}, votre abonnement de ${formatCurrency(artist.subscriptionAmount || 0)} expire dans ${artist.daysRemaining} jours. Veuillez vous réabonner pour profiter de nos services.`);
                        }}
                        className={cn(
                          "p-3 rounded-lg cursor-pointer transition-all border",
                          selectedArtistForMessage?.id === artist.id 
                            ? "bg-primary/10 border-primary/30" 
                            : "bg-card hover:bg-muted/50 border-border"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold",
                              artist.daysRemaining && artist.daysRemaining <= 5 
                                ? "bg-destructive/10 text-destructive" 
                                : "bg-warning/10 text-warning"
                            )}>
                              {artist.daysRemaining}j
                            </div>
                            <div>
                              <p className="font-medium text-foreground text-sm">{artist.name}</p>
                              <p className="text-xs text-muted-foreground">{formatCurrency(artist.subscriptionAmount || 0)}</p>
                            </div>
                          </div>
                          {selectedArtistForMessage?.id === artist.id && (
                            <Check className="w-4 h-4 text-primary" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* Zone de message */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Message à envoyer</Label>
                {selectedArtistForMessage ? (
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-muted/30 border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-bold text-primary">
                            {selectedArtistForMessage.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">{selectedArtistForMessage.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(selectedArtistForMessage.subscriptionAmount || 0)} • {selectedArtistForMessage.daysRemaining} jours restants
                          </p>
                        </div>
                      </div>
                    </div>
                    <Textarea
                      value={expirationMessage}
                      onChange={(e) => setExpirationMessage(e.target.value)}
                      rows={5}
                      placeholder="Écrivez votre message..."
                      className="bg-background border-border resize-none"
                    />
                    <Button 
                      onClick={handleSendMessage}
                      className="w-full bg-primary hover:bg-primary/90"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Envoyer le message
                    </Button>
                  </div>
                ) : (
                  <div className="h-[220px] flex items-center justify-center rounded-lg border border-dashed border-border bg-muted/20">
                    <div className="text-center">
                      <Mail className="w-10 h-10 mx-auto mb-2 text-muted-foreground/50" />
                      <p className="text-sm text-muted-foreground">Sélectionnez un artiste pour composer un message</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
                <Check className="w-8 h-8 text-success" />
              </div>
              <p className="text-foreground font-medium">Tout est en ordre !</p>
              <p className="text-sm text-muted-foreground mt-1">
                Aucun artiste avec abonnement expirant dans les 15 prochains jours
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Artist Payment Section */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-3 sm:pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-foreground text-base sm:text-lg">Paiement des Artistes</CardTitle>
              <CardDescription className="text-muted-foreground text-xs sm:text-sm">
                Effectuez les paiements aux artistes
              </CardDescription>
            </div>
            <Button 
              onClick={openPaymentDialog}
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md w-full sm:w-auto"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Nouveau paiement
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Payment History */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-foreground text-base sm:text-lg">Historique des Paiements</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          <ScrollArea className="w-full">
            <div className="min-w-[500px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Artiste</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Montant</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm hidden sm:table-cell">Méthode</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm hidden md:table-cell">Téléphone</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm hidden sm:table-cell">Date</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Statut</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentHistory.map((payment) => (
                    <TableRow key={payment.id} className="border-border">
                      <TableCell className="font-medium text-foreground text-sm py-2 sm:py-4">{payment.artist}</TableCell>
                      <TableCell className="text-success font-medium text-sm">{payment.amount}</TableCell>
                      <TableCell className="text-foreground text-sm hidden sm:table-cell">{payment.method}</TableCell>
                      <TableCell className="text-muted-foreground text-sm hidden md:table-cell">{payment.phone}</TableCell>
                      <TableCell className="text-muted-foreground text-sm hidden sm:table-cell">{payment.date}</TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-muted-foreground hover:text-destructive h-8 w-8"
                          onClick={() => handleDeletePayment(payment.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Edit Plan Dialog */}
      <Dialog open={isEditPlanOpen} onOpenChange={setIsEditPlanOpen}>
        <DialogContent className="bg-card border-border max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Modifier {selectedPlan?.name}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Modifiez les paramètres de cette tranche d'abonnement
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-foreground">Prix (FC)</Label>
              <Input
                type="number"
                value={editForm.price}
                onChange={(e) => setEditForm({ ...editForm, price: parseInt(e.target.value) || 0 })}
                className="bg-background border-border"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground">Limite audios</Label>
                <Input
                  type="number"
                  value={editForm.audioLimit}
                  onChange={(e) => setEditForm({ ...editForm, audioLimit: parseInt(e.target.value) || 0 })}
                  className="bg-background border-border"
                  placeholder="-1 pour illimité"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground">Limite vidéos</Label>
                <Input
                  type="number"
                  value={editForm.videoLimit}
                  onChange={(e) => setEditForm({ ...editForm, videoLimit: parseInt(e.target.value) || 0 })}
                  className="bg-background border-border"
                  placeholder="-1 pour illimité"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsEditPlanOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handleEditPlan} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
              <Check className="w-4 h-4 mr-2" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="bg-card border-border max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Nouveau Paiement</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Effectuez un paiement à un artiste
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Artist Selection */}
            <div className="space-y-2">
              <Label className="text-foreground">Artiste *</Label>
              <Popover open={artistOpen} onOpenChange={setArtistOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={artistOpen}
                    className={`w-full justify-between bg-background border-border h-11 ${errors.artist ? 'border-destructive' : ''}`}
                  >
                    {selectedArtist ? selectedArtist.name : "Choisir un artiste..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0 bg-card border-border shadow-xl z-[200]" align="start">
                  <Command className="bg-transparent">
                    <CommandInput placeholder="Rechercher un artiste..." className="border-b border-border" />
                    <CommandList>
                      <CommandEmpty>Aucun artiste trouvé.</CommandEmpty>
                      <CommandGroup>
                        {artists.map((artist) => (
                          <CommandItem
                            key={artist.id}
                            value={artist.name}
                            onSelect={() => handleArtistSelect(artist)}
                            className="cursor-pointer hover:bg-muted"
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedArtist?.id === artist.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            <div className="flex flex-col">
                              <span>{artist.name}</span>
                              <span className="text-xs text-muted-foreground">
                                Solde: {formatCurrency(artist.availableBalance)}
                              </span>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.artist && <p className="text-xs text-destructive">{errors.artist}</p>}
            </div>

            {/* Show balance when artist selected */}
            {selectedArtist && (
              <div className="p-3 bg-muted/30 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Solde disponible:</span>
                  <span className="font-bold text-success">{formatCurrency(selectedArtist.availableBalance)}</span>
                </div>
              </div>
            )}

            {/* Amount */}
            <div className="space-y-2">
              <Label className="text-foreground">Montant (FC) *</Label>
              <Input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Entrez le montant"
                className={`bg-background border-border ${errors.amount ? 'border-destructive' : ''}`}
              />
              {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <Label className="text-foreground">Moyen de paiement *</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger className={`bg-background border-border ${errors.method ? 'border-destructive' : ''}`}>
                  <SelectValue placeholder="Choisir..." />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="orange">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-orange-500" />
                      Orange Money
                    </div>
                  </SelectItem>
                  <SelectItem value="mpesa">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-green-500" />
                      M-Pesa
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              {errors.method && <p className="text-xs text-destructive">{errors.method}</p>}
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <Label className="text-foreground">Numéro de téléphone *</Label>
              <Input
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+243 XXX XXX XXX"
                className={`bg-background border-border ${errors.phone ? 'border-destructive' : ''}`}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handlePayment} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
              <Check className="w-4 h-4 mr-2" />
              Confirmer le paiement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Abonnements;
