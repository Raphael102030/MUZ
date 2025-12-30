import { useState } from "react";
import { 
  DollarSign, 
  TrendingUp, 
  CreditCard, 
  ArrowUpRight,
  Smartphone,
  Check,
  Wallet,
  Trash2,
  Percent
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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface WithdrawalRecord {
  id: number;
  amount: number;
  method: string;
  phone: string;
  date: string;
  status: "completed" | "pending" | "failed";
}

const initialMonthlyRevenue = [
  { month: "Jan", abonnements: 240000, ventes: 400000 },
  { month: "Fév", abonnements: 139800, ventes: 300000 },
  { month: "Mar", abonnements: 380000, ventes: 500000 },
  { month: "Avr", abonnements: 390800, ventes: 478000 },
  { month: "Mai", abonnements: 480000, ventes: 589000 },
  { month: "Jun", abonnements: 380000, ventes: 439000 },
];

const initialWithdrawalHistory: WithdrawalRecord[] = [
  { id: 1, amount: 250000, method: "Orange Money", phone: "+243 123 456 789", date: "2024-01-15", status: "completed" },
  { id: 2, amount: 180000, method: "M-Pesa", phone: "+243 987 654 321", date: "2024-01-10", status: "completed" },
  { id: 3, amount: 320000, method: "Orange Money", phone: "+243 123 456 789", date: "2024-01-05", status: "pending" },
  { id: 4, amount: 150000, method: "M-Pesa", phone: "+243 987 654 321", date: "2023-12-28", status: "completed" },
];

const Revenus = () => {
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState<"orange" | "mpesa">("orange");
  const [withdrawPhone, setWithdrawPhone] = useState("");
  const [monthlyRevenue] = useState(initialMonthlyRevenue);
  const [withdrawalHistory, setWithdrawalHistory] = useState<WithdrawalRecord[]>(initialWithdrawalHistory);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Calculate totals
  const totalSubscriptionRevenue = 800000;
  const totalPurchaseRevenue = 500000;
  
  // Admin commission calculations
  const subscriptionCommission = totalSubscriptionRevenue * 0.25;
  const purchaseCommission = totalPurchaseRevenue * 0.10;
  const totalAdminCommission = subscriptionCommission + purchaseCommission;
  
  // Payment method balances (state)
  const [paymentBalances, setPaymentBalances] = useState({
    orangeMoney: 145000,
    mpesa: 109500
  });
  
  const [availableBalance, setAvailableBalance] = useState(totalAdminCommission);

  const validatePhone = (phone: string) => {
    const regex = /^\+?[\d\s-]{10,}$/;
    return regex.test(phone);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CD', { style: 'decimal' }).format(amount) + ' FC';
  };

  const getSelectedMethodBalance = () => {
    return withdrawMethod === 'orange' ? paymentBalances.orangeMoney : paymentBalances.mpesa;
  };

  const handleWithdraw = () => {
    const newErrors: Record<string, string> = {};
    const amount = parseFloat(withdrawAmount);
    const methodBalance = getSelectedMethodBalance();
    
    if (!withdrawAmount || amount <= 0) {
      newErrors.amount = "Le montant doit être supérieur à 0";
    } else if (amount > methodBalance) {
      newErrors.amount = `Montant supérieur au solde ${withdrawMethod === 'orange' ? 'Orange Money' : 'M-Pesa'} (${formatCurrency(methodBalance)})`;
    }
    if (!withdrawMethod) {
      newErrors.method = "Veuillez choisir un moyen de paiement";
    }
    if (!withdrawPhone) {
      newErrors.phone = "Le numéro de téléphone est obligatoire";
    } else if (!validatePhone(withdrawPhone)) {
      newErrors.phone = "Format de téléphone invalide (ex: +243 XXX XXX XXX)";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // Update balances
    setAvailableBalance(prev => prev - amount);
    setPaymentBalances(prev => ({
      ...prev,
      [withdrawMethod === 'orange' ? 'orangeMoney' : 'mpesa']: 
        prev[withdrawMethod === 'orange' ? 'orangeMoney' : 'mpesa'] - amount
    }));

    // Add new withdrawal to history
    const newWithdrawal: WithdrawalRecord = {
      id: Date.now(),
      amount: amount,
      method: withdrawMethod === "orange" ? "Orange Money" : "M-Pesa",
      phone: withdrawPhone,
      date: new Date().toISOString().split('T')[0],
      status: "pending"
    };
    setWithdrawalHistory([newWithdrawal, ...withdrawalHistory]);

    toast({ 
      title: "Retrait effectué", 
      description: `Retrait de ${formatCurrency(amount)} via ${withdrawMethod === "orange" ? "Orange Money" : "M-Pesa"} traité avec succès.` 
    });
    setIsWithdrawOpen(false);
    setWithdrawAmount("");
    setWithdrawPhone("");
    setErrors({});
  };

  const handleDeleteWithdrawal = (id: number) => {
    setWithdrawalHistory(withdrawalHistory.filter(w => w.id !== id));
    toast({ title: "Succès", description: "Retrait supprimé" });
  };

  const getStatusBadge = (status: WithdrawalRecord["status"]) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-success/10 text-success border-success/20 text-xs">Complété</Badge>;
      case "pending":
        return <Badge className="bg-warning/10 text-warning border-warning/20 text-xs">En attente</Badge>;
      case "failed":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-xs">Échoué</Badge>;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in w-full overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Gestion des Revenus Admin</h1>
        <p className="text-muted-foreground text-sm mt-1">Suivez vos commissions et effectuez des retraits</p>
      </div>

      {/* Revenue Sources */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <CreditCard className="w-5 h-5 text-info" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Solde Abonnements</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(totalSubscriptionRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Solde Achats Œuvres</p>
                <p className="text-lg font-bold text-foreground">{formatCurrency(totalPurchaseRevenue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Smartphone className="w-5 h-5 text-orange-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Orange Money</p>
                <p className="text-lg font-bold text-orange-500">{formatCurrency(paymentBalances.orangeMoney)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Smartphone className="w-5 h-5 text-green-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">M-Pesa</p>
                <p className="text-lg font-bold text-green-500">{formatCurrency(paymentBalances.mpesa)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commission Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-info/10 via-info/5 to-transparent border-info/20">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-info/20">
                <Percent className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Commission Abonnements</p>
                <p className="text-xs text-info">25% du total</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-info">{formatCurrency(subscriptionCommission)}</p>
            <p className="text-xs text-muted-foreground mt-1">Base: {formatCurrency(totalSubscriptionRevenue)}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-success/10 via-success/5 to-transparent border-success/20">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-success/20">
                <Percent className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Commission Achats</p>
                <p className="text-xs text-success">10% du total</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-success">{formatCurrency(purchaseCommission)}</p>
            <p className="text-xs text-muted-foreground mt-1">Base: {formatCurrency(totalPurchaseRevenue)}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Wallet className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Commission Admin</p>
                <p className="text-xs text-primary">25% + 10%</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-primary">{formatCurrency(totalAdminCommission)}</p>
            <p className="text-xs text-muted-foreground mt-1">Somme des commissions</p>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal Section */}
      <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20 shadow-md">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="space-y-1 sm:space-y-2">
              <h3 className="text-base sm:text-lg font-semibold text-foreground">Solde Disponible</h3>
              <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">{formatCurrency(availableBalance)}</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Commission admin (25% abonnements + 10% achats)
              </p>
            </div>
            <Button 
              onClick={() => {
                setErrors({});
                setWithdrawAmount("");
                setWithdrawPhone("");
                setIsWithdrawOpen(true);
              }} 
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md w-full sm:w-auto"
              disabled={availableBalance <= 0}
            >
              <Wallet className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Effectuer un retrait
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Revenue Trend */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-foreground text-sm sm:text-base">Évolution des Revenus</CardTitle>
          </CardHeader>
          <CardContent className="p-2 sm:p-6 pt-0">
            <div className="h-[250px] sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient id="colorAbonnements" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(217 91% 60%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(217 91% 60%)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorVentes2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(142 71% 45%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(142 71% 45%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
                  <XAxis dataKey="month" stroke="hsl(215 16% 47%)" fontSize={10} />
                  <YAxis stroke="hsl(215 16% 47%)" fontSize={10} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ 
                      backgroundColor: 'hsl(0 0% 100%)', 
                      border: '1px solid hsl(214 32% 91%)',
                      borderRadius: '8px',
                      color: 'hsl(222 47% 11%)',
                      boxShadow: '0 4px 6px -1px hsl(222 47% 11% / 0.1)',
                      fontSize: '12px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="abonnements" 
                    stroke="hsl(217 91% 60%)" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorAbonnements)" 
                    name="Abonnements"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="ventes" 
                    stroke="hsl(142 71% 45%)" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorVentes2)" 
                    name="Ventes"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Commission Chart */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="pb-2 sm:pb-4">
            <CardTitle className="text-foreground text-sm sm:text-base">Commission Admin par Mois</CardTitle>
          </CardHeader>
          <CardContent className="p-2 sm:p-6 pt-0">
            <div className="h-[250px] sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenue.map(m => ({
                  ...m,
                  commission: m.abonnements * 0.25 + m.ventes * 0.10
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
                  <XAxis dataKey="month" stroke="hsl(215 16% 47%)" fontSize={10} />
                  <YAxis stroke="hsl(215 16% 47%)" fontSize={10} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ 
                      backgroundColor: 'hsl(0 0% 100%)', 
                      border: '1px solid hsl(214 32% 91%)',
                      borderRadius: '8px',
                      color: 'hsl(222 47% 11%)',
                      boxShadow: '0 4px 6px -1px hsl(222 47% 11% / 0.1)',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="commission" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} name="Commission" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Withdrawal History */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-foreground text-sm sm:text-base">Historique des Retraits</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          <div className="overflow-x-auto">
            <div className="min-w-[450px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Montant</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Méthode</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm hidden md:table-cell">Téléphone</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm hidden sm:table-cell">Date</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Statut</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {withdrawalHistory.map((withdrawal) => (
                    <TableRow key={withdrawal.id} className="border-border">
                      <TableCell className="font-medium text-success text-sm py-2 sm:py-4">{formatCurrency(withdrawal.amount)}</TableCell>
                      <TableCell className="text-foreground text-sm">{withdrawal.method}</TableCell>
                      <TableCell className="text-muted-foreground text-sm hidden md:table-cell">{withdrawal.phone}</TableCell>
                      <TableCell className="text-muted-foreground text-sm hidden sm:table-cell">{withdrawal.date}</TableCell>
                      <TableCell>{getStatusBadge(withdrawal.status)}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDeleteWithdrawal(withdrawal.id)}
                          className="text-muted-foreground hover:text-destructive h-8 w-8"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Withdrawal Dialog */}
      <Dialog open={isWithdrawOpen} onOpenChange={setIsWithdrawOpen}>
        <DialogContent className="bg-card border-border text-foreground shadow-xl max-w-[95vw] sm:max-w-md mx-auto max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Effectuer un retrait</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Retirez vos commissions vers votre compte mobile money
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Affichage des soldes */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-muted/50 rounded-lg">
              <div className="text-center">
                <p className="text-xs text-muted-foreground">Solde Total</p>
                <p className="text-lg font-bold text-primary">{formatCurrency(availableBalance)}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  Solde {withdrawMethod === 'orange' ? 'Orange Money' : 'M-Pesa'}
                </p>
                <p className={`text-lg font-bold ${withdrawMethod === 'orange' ? 'text-orange-500' : 'text-green-500'}`}>
                  {formatCurrency(getSelectedMethodBalance())}
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Moyen de paiement</Label>
              <Select value={withdrawMethod} onValueChange={(value: "orange" | "mpesa") => {
                setWithdrawMethod(value);
                setErrors({});
              }}>
                <SelectTrigger className={cn("bg-background border-border h-11", errors.method && "border-destructive")}>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border shadow-xl z-[200]">
                  <SelectItem value="orange">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-orange-500" />
                      <span>Orange Money ({formatCurrency(paymentBalances.orangeMoney)})</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="mpesa">
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-green-500" />
                      <span>M-Pesa ({formatCurrency(paymentBalances.mpesa)})</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              {errors.method && <p className="text-xs text-destructive">{errors.method}</p>}
            </div>
            
            <div className="space-y-2">
              <Label>Montant (FC)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => {
                    setWithdrawAmount(e.target.value);
                    setErrors({});
                  }}
                  placeholder="0"
                  className={cn("pl-10 bg-background border-border h-11", errors.amount && "border-destructive")}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Maximum disponible: <span className={`font-medium ${withdrawMethod === 'orange' ? 'text-orange-500' : 'text-green-500'}`}>
                  {formatCurrency(getSelectedMethodBalance())}
                </span>
              </p>
              {errors.amount && <p className="text-xs text-destructive">{errors.amount}</p>}
            </div>
            
            <div className="space-y-2">
              <Label>Numéro de téléphone</Label>
              <Input
                value={withdrawPhone}
                onChange={(e) => {
                  setWithdrawPhone(e.target.value);
                  setErrors({});
                }}
                placeholder="+243 XXX XXX XXX"
                className={cn("bg-background border-border h-11", errors.phone && "border-destructive")}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsWithdrawOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handleWithdraw} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">
              <Check className="w-4 h-4 mr-2" />
              Confirmer le retrait
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Revenus;