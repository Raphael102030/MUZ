import { useState } from "react";
import { 
  Search, 
  MoreHorizontal, 
  User, 
  Headphones,
  Music,
  DollarSign,
  Eye,
  Ban,
  Trash2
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
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Auditeur {
  id: number;
  name: string;
  email: string;
  phone: string;
  purchases: number;
  spent: string;
  joinDate: string;
  lastActivity: string;
  status: "actif" | "inactif" | "banni";
}

const initialAuditeurs: Auditeur[] = [
  { id: 1, name: "Jean Mukendi", email: "jean@email.com", phone: "+243 123 456 789", purchases: 45, spent: "$89.55", joinDate: "2023-03-15", lastActivity: "2024-01-15", status: "actif" },
  { id: 2, name: "Marie Kabila", email: "marie@email.com", phone: "+243 987 654 321", purchases: 23, spent: "$45.77", joinDate: "2023-06-20", lastActivity: "2024-01-14", status: "actif" },
  { id: 3, name: "Pierre Lumumba", email: "pierre@email.com", phone: "+243 555 123 456", purchases: 12, spent: "$23.88", joinDate: "2023-09-10", lastActivity: "2024-01-10", status: "inactif" },
  { id: 4, name: "Sophie Ngalula", email: "sophie@email.com", phone: "+243 444 789 012", purchases: 67, spent: "$133.33", joinDate: "2022-11-05", lastActivity: "2024-01-15", status: "actif" },
  { id: 5, name: "David Kasongo", email: "david@email.com", phone: "+243 666 345 678", purchases: 3, spent: "$5.97", joinDate: "2024-01-01", lastActivity: "2024-01-08", status: "banni" },
  { id: 6, name: "Alice Mbala", email: "alice@email.com", phone: "+243 777 901 234", purchases: 89, spent: "$177.11", joinDate: "2022-08-14", lastActivity: "2024-01-15", status: "actif" },
  { id: 7, name: "Robert Tshisekedi", email: "robert@email.com", phone: "+243 888 567 890", purchases: 34, spent: "$67.66", joinDate: "2023-04-22", lastActivity: "2024-01-12", status: "actif" },
];

const Auditeurs = () => {
  const [auditeurs, setAuditeurs] = useState<Auditeur[]>(initialAuditeurs);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedAuditeur, setSelectedAuditeur] = useState<Auditeur | null>(null);
  const { toast } = useToast();

  const filteredAuditeurs = auditeurs.filter(a => 
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBan = (auditeur: Auditeur) => {
    const newStatus = auditeur.status === "banni" ? "actif" : "banni";
    setAuditeurs(auditeurs.map(a => 
      a.id === auditeur.id ? { ...a, status: newStatus } : a
    ));
    toast({ 
      title: "Succès", 
      description: `Auditeur ${newStatus === "banni" ? "banni" : "débanni"} avec succès` 
    });
  };

  const handleDelete = () => {
    if (!selectedAuditeur) return;
    setAuditeurs(auditeurs.filter(a => a.id !== selectedAuditeur.id));
    setIsDeleteOpen(false);
    toast({ title: "Succès", description: "Auditeur supprimé avec succès" });
  };

  const openDetail = (auditeur: Auditeur) => {
    setSelectedAuditeur(auditeur);
    setIsDetailOpen(true);
  };

  const openDelete = (auditeur: Auditeur) => {
    setSelectedAuditeur(auditeur);
    setIsDeleteOpen(true);
  };

  const getStatusBadge = (status: Auditeur["status"]) => {
    switch (status) {
      case "actif":
        return <Badge className="bg-success/10 text-success border-success/20 hover:bg-success/20">Actif</Badge>;
      case "inactif":
        return <Badge className="bg-muted text-muted-foreground border-muted hover:bg-muted">Inactif</Badge>;
      case "banni":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20">Banni</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Gestion des Auditeurs</h1>
        <p className="text-muted-foreground mt-1">Gérez les auditeurs de votre plateforme</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 shadow-sm">
                <Headphones className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Auditeurs</p>
                <p className="text-xl font-bold text-foreground">{auditeurs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10 shadow-sm">
                <User className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Actifs</p>
                <p className="text-xl font-bold text-foreground">{auditeurs.filter(a => a.status === "actif").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10 shadow-sm">
                <Music className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Achats</p>
                <p className="text-xl font-bold text-foreground">{auditeurs.reduce((sum, a) => sum + a.purchases, 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10 shadow-sm">
                <DollarSign className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Dépensé</p>
                <p className="text-xl font-bold text-foreground">
                  ${auditeurs.reduce((sum, a) => sum + parseFloat(a.spent.replace('$', '')), 0).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <CardTitle className="text-foreground">Liste des Auditeurs</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background border-border text-foreground"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Auditeur</TableHead>
                  <TableHead className="text-muted-foreground hidden md:table-cell">Téléphone</TableHead>
                  <TableHead className="text-muted-foreground">Achats</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Dépensé</TableHead>
                  <TableHead className="text-muted-foreground hidden lg:table-cell">Dernière activité</TableHead>
                  <TableHead className="text-muted-foreground">Statut</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAuditeurs.map((auditeur) => (
                  <TableRow key={auditeur.id} className="border-border">
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{auditeur.name}</p>
                        <p className="text-sm text-muted-foreground">{auditeur.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-foreground hidden md:table-cell">{auditeur.phone}</TableCell>
                    <TableCell className="text-foreground">{auditeur.purchases}</TableCell>
                    <TableCell className="text-success font-medium hidden lg:table-cell">{auditeur.spent}</TableCell>
                    <TableCell className="text-muted-foreground hidden lg:table-cell">{auditeur.lastActivity}</TableCell>
                    <TableCell>{getStatusBadge(auditeur.status)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 shadow-lg">
                          <DropdownMenuItem onClick={() => openDetail(auditeur)} className="cursor-pointer">
                            <Eye className="w-4 h-4 mr-2" />
                            Voir détails
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleBan(auditeur)} className="cursor-pointer">
                            <Ban className="w-4 h-4 mr-2" />
                            {auditeur.status === "banni" ? "Débannir" : "Bannir"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => openDelete(auditeur)}
                            className="text-destructive focus:text-destructive cursor-pointer"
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
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="bg-card border-border text-foreground shadow-xl">
          <DialogHeader>
            <DialogTitle>Détails de l'auditeur</DialogTitle>
          </DialogHeader>
          {selectedAuditeur && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nom</p>
                  <p className="font-medium">{selectedAuditeur.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedAuditeur.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Téléphone</p>
                  <p className="font-medium">{selectedAuditeur.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  {getStatusBadge(selectedAuditeur.status)}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total achats</p>
                  <p className="font-medium">{selectedAuditeur.purchases} titres</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total dépensé</p>
                  <p className="font-medium text-success">{selectedAuditeur.spent}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date d'inscription</p>
                  <p className="font-medium">{selectedAuditeur.joinDate}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Dernière activité</p>
                  <p className="font-medium">{selectedAuditeur.lastActivity}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailOpen(false)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="bg-card border-border text-foreground shadow-xl">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Êtes-vous sûr de vouloir supprimer l'auditeur "{selectedAuditeur?.name}" ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Annuler</Button>
            <Button onClick={handleDelete} variant="destructive">Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Auditeurs;