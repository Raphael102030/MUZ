import { useState } from "react";
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  AlertTriangle, 
  Pause, 
  Play,
  X,
  Music,
  User,
  Video,
  Headphones,
  Eye,
  EyeOff,
  Check,
  CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface Artist {
  id: number;
  name: string;
  email: string;
  phone: string;
  audios: number;
  videos: number;
  revenue: number;
  subscriptionAmount: number | null;
  status: "actif" | "suspendu" | "averti";
  joinDate: string;
}

const initialArtists: Artist[] = [
  { id: 1, name: "DJ Fally", email: "fally@email.com", phone: "+243 123 456 789", audios: 10, videos: 2, revenue: 125000, subscriptionAmount: 10000, status: "actif", joinDate: "2023-06-15" },
  { id: 2, name: "Koffi Olomide", email: "koffi@email.com", phone: "+243 987 654 321", audios: 35, videos: 10, revenue: 850000, subscriptionAmount: 20000, status: "actif", joinDate: "2022-03-20" },
  { id: 3, name: "Innoss'B", email: "innoss@email.com", phone: "+243 555 123 456", audios: 6, videos: 2, revenue: 65000, subscriptionAmount: null, status: "suspendu", joinDate: "2023-09-10" },
  { id: 4, name: "Gaz Mawete", email: "gaz@email.com", phone: "+243 444 789 012", audios: 18, videos: 5, revenue: 210000, subscriptionAmount: 5000, status: "actif", joinDate: "2023-01-05" },
  { id: 5, name: "Tayc", email: "tayc@email.com", phone: "+243 666 345 678", audios: 12, videos: 3, revenue: 180000, subscriptionAmount: null, status: "averti", joinDate: "2023-04-22" },
  { id: 6, name: "Ferre Gola", email: "ferre@email.com", phone: "+243 777 901 234", audios: 46, videos: 10, revenue: 1200000, subscriptionAmount: 20000, status: "actif", joinDate: "2021-11-30" },
  { id: 7, name: "Héritier Watanabe", email: "heritier@email.com", phone: "+243 888 567 890", audios: 28, videos: 6, revenue: 420000, subscriptionAmount: 10000, status: "actif", joinDate: "2022-08-14" },
];

const Artistes = () => {
  const [artists, setArtists] = useState<Artist[]>(initialArtists);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isWarnOpen, setIsWarnOpen] = useState(false);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    phone: "",
    password: "",
    confirmPassword: ""
  });
  const [warnMessage, setWarnMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState({ password: false, confirm: false });
  const { toast } = useToast();

  const filteredArtists = artists.filter(artist => 
    artist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    artist.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate totals
  const totalArtists = artists.length;
  const totalAudios = artists.reduce((sum, a) => sum + a.audios, 0);
  const totalVideos = artists.reduce((sum, a) => sum + a.videos, 0);
  const totalRevenue = artists.reduce((sum, a) => sum + a.revenue, 0);

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePhone = (phone: string) => {
    const regex = /^\+?[\d\s-]{10,}$/;
    return phone === "" || regex.test(phone);
  };

  const validatePassword = (password: string) => {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasMinLength = password.length >= 8;
    return { hasUpperCase, hasLowerCase, hasSpecialChar, hasMinLength, isValid: hasUpperCase && hasLowerCase && hasSpecialChar && hasMinLength };
  };

  const passwordValidation = validatePassword(formData.password);

  const validateForm = (isEdit = false) => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Le nom est obligatoire";
    }
    if (!formData.email.trim()) {
      newErrors.email = "L'email est obligatoire";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Format d'email invalide";
    }
    if (formData.phone && !validatePhone(formData.phone)) {
      newErrors.phone = "Format de téléphone invalide";
    }
    
    // Password validation only for add
    if (!isEdit) {
      if (!formData.password) {
        newErrors.password = "Le mot de passe est obligatoire";
      } else if (!passwordValidation.isValid) {
        newErrors.password = "Le mot de passe ne respecte pas les critères de sécurité";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CD', { style: 'decimal' }).format(amount) + ' FC';
  };

  const handleAdd = () => {
    if (!validateForm()) return;
    
    const newArtist: Artist = {
      id: Date.now(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      audios: 0,
      videos: 0,
      revenue: 0,
      subscriptionAmount: null,
      status: "actif",
      joinDate: new Date().toISOString().split('T')[0]
    };
    setArtists([...artists, newArtist]);
    setFormData({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    setErrors({});
    setIsAddOpen(false);
    toast({ title: "Succès", description: "Compte artiste créé avec succès" });
  };

  const handleEdit = () => {
    if (!selectedArtist || !validateForm(true)) return;
    setArtists(artists.map(a => 
      a.id === selectedArtist.id 
        ? { ...a, name: formData.name, email: formData.email, phone: formData.phone }
        : a
    ));
    setIsEditOpen(false);
    setErrors({});
    toast({ title: "Succès", description: "Artiste modifié avec succès" });
  };

  const handleDelete = () => {
    if (!selectedArtist) return;
    setArtists(artists.filter(a => a.id !== selectedArtist.id));
    setIsDeleteOpen(false);
    toast({ title: "Succès", description: "Artiste supprimé avec succès" });
  };

  const handleSuspend = (artist: Artist) => {
    const newStatus = artist.status === "suspendu" ? "actif" : "suspendu";
    setArtists(artists.map(a => 
      a.id === artist.id ? { ...a, status: newStatus } : a
    ));
    toast({ 
      title: "Succès", 
      description: `Artiste ${newStatus === "suspendu" ? "suspendu" : "réactivé"} avec succès` 
    });
  };

  const handleWarn = () => {
    if (!selectedArtist || !warnMessage) return;
    setArtists(artists.map(a => 
      a.id === selectedArtist.id ? { ...a, status: "averti" } : a
    ));
    setIsWarnOpen(false);
    setWarnMessage("");
    toast({ title: "Avertissement envoyé", description: "L'artiste a été averti" });
  };

  const openEdit = (artist: Artist) => {
    setSelectedArtist(artist);
    setFormData({ name: artist.name, email: artist.email, phone: artist.phone, password: "", confirmPassword: "" });
    setErrors({});
    setIsEditOpen(true);
  };

  const openDelete = (artist: Artist) => {
    setSelectedArtist(artist);
    setIsDeleteOpen(true);
  };

  const openWarn = (artist: Artist) => {
    setSelectedArtist(artist);
    setIsWarnOpen(true);
  };

  const openAdd = () => {
    setFormData({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
    setErrors({});
    setShowPassword({ password: false, confirm: false });
    setIsAddOpen(true);
  };

  const getStatusBadge = (status: Artist["status"]) => {
    switch (status) {
      case "actif":
        return <Badge className="bg-success/20 text-success hover:bg-success/30">Actif</Badge>;
      case "suspendu":
        return <Badge className="bg-destructive/20 text-destructive hover:bg-destructive/30">Suspendu</Badge>;
      case "averti":
        return <Badge className="bg-warning/20 text-warning hover:bg-warning/30">Averti</Badge>;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Gestion des Artistes</h1>
          <p className="text-muted-foreground text-sm mt-1">Gérez les artistes de votre plateforme</p>
        </div>
        <Button onClick={openAdd} className="bg-primary hover:bg-primary/90 text-primary-foreground w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un artiste
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-card border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Artistes</p>
                <p className="text-lg sm:text-xl font-bold text-foreground">{totalArtists}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-2 rounded-lg bg-accent/10 flex-shrink-0">
                <Headphones className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Audios</p>
                <p className="text-lg sm:text-xl font-bold text-foreground">{totalAudios}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-2 rounded-lg bg-info/10 flex-shrink-0">
                <Video className="w-4 h-4 sm:w-5 sm:h-5 text-info" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Vidéos</p>
                <p className="text-lg sm:text-xl font-bold text-foreground">{totalVideos}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="p-2 rounded-lg bg-success/10 flex-shrink-0">
                <Music className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground truncate">Total Revenus</p>
                <p className="text-base sm:text-lg font-bold text-success truncate">{formatCurrency(totalRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search & Table */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3 sm:pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-foreground text-base sm:text-lg">Liste des Artistes</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-input border-border text-foreground h-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Artiste</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Œuvres Publiées</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Abonnement</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Revenus</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Statut</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredArtists.map((artist) => (
                    <TableRow key={artist.id} className="border-border">
                      <TableCell className="py-2 sm:py-4">
                        <div>
                          <p className="font-medium text-foreground text-sm">{artist.name}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[120px] sm:max-w-none">{artist.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs sm:text-sm text-foreground flex items-center gap-1">
                            <Headphones className="w-3 h-3 text-accent" /> {artist.audios} audios
                          </span>
                          <span className="text-xs sm:text-sm text-foreground flex items-center gap-1">
                            <Video className="w-3 h-3 text-info" /> {artist.videos} vidéos
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {artist.subscriptionAmount ? (
                          <Badge className="bg-primary/10 text-primary text-xs">
                            <CreditCard className="w-3 h-3 mr-1" />
                            {formatCurrency(artist.subscriptionAmount)}
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground text-xs">
                            Non abonné
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-success font-medium text-sm">{formatCurrency(artist.revenue)}</TableCell>
                      <TableCell>{getStatusBadge(artist.status)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 z-[100]">
                            <DropdownMenuItem onClick={() => openEdit(artist)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSuspend(artist)}>
                              {artist.status === "suspendu" ? (
                                <>
                                  <Play className="w-4 h-4 mr-2" />
                                  Réactiver
                                </>
                              ) : (
                                <>
                                  <Pause className="w-4 h-4 mr-2" />
                                  Suspendre
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openWarn(artist)}>
                              <AlertTriangle className="w-4 h-4 mr-2" />
                              Avertir
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => openDelete(artist)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-[95vw] sm:max-w-lg mx-auto max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Créer un compte artiste</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Remplissez les informations pour créer le compte
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nom complet *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Nom de l'artiste"
                className={`bg-background border-border h-11 ${errors.name ? 'border-destructive' : ''}`}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="email@example.com"
                  className={`bg-background border-border h-11 ${errors.email ? 'border-destructive' : ''}`}
                />
                {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+243 XXX XXX XXX"
                  className={`bg-background border-border h-11 ${errors.phone ? 'border-destructive' : ''}`}
                />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Mot de passe *</Label>
              <div className="relative">
                <Input
                  type={showPassword.password ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  className={`bg-background border-border h-11 pr-10 ${errors.password ? 'border-destructive' : ''}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setShowPassword({ ...showPassword, password: !showPassword.password })}
                >
                  {showPassword.password ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
              
              {/* Password strength indicators */}
              {formData.password && (
                <div className="grid grid-cols-2 gap-2 mt-2 p-3 bg-muted/30 rounded-lg">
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
            <div className="space-y-2">
              <Label>Confirmer le mot de passe *</Label>
              <div className="relative">
                <Input
                  type={showPassword.confirm ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="••••••••"
                  className={`bg-background border-border h-11 pr-10 ${errors.confirmPassword ? 'border-destructive' : ''}`}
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
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsAddOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handleAdd} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Créer le compte
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-[95vw] sm:max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle>Modifier l'artiste</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nom complet</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`bg-background border-border h-11 ${errors.name ? 'border-destructive' : ''}`}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`bg-background border-border h-11 ${errors.email ? 'border-destructive' : ''}`}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className={`bg-background border-border h-11 ${errors.phone ? 'border-destructive' : ''}`}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handleEdit} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-[95vw] sm:max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle>Supprimer l'artiste</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Êtes-vous sûr de vouloir supprimer {selectedArtist?.name} ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete} className="w-full sm:w-auto">
              <Trash2 className="w-4 h-4 mr-2" />
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Warn Dialog */}
      <Dialog open={isWarnOpen} onOpenChange={setIsWarnOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-[95vw] sm:max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle>Avertir {selectedArtist?.name}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Envoyez un avertissement à cet artiste
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              value={warnMessage}
              onChange={(e) => setWarnMessage(e.target.value)}
              placeholder="Message d'avertissement..."
              rows={4}
              className="bg-background border-border resize-none"
            />
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsWarnOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handleWarn} className="bg-warning hover:bg-warning/90 text-warning-foreground w-full sm:w-auto">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Envoyer l'avertissement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Artistes;
