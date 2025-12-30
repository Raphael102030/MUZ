import { useState } from "react";
import { 
  Smartphone,
  Wallet,
  TrendingUp,
  Percent,
  Heart,
  ArrowUpRight,
  Calculator,
  ArrowDownCircle,
  PiggyBank,
  AlertCircle,
  User,
  Phone,
  DollarSign
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { useToast } from "@/hooks/use-toast";

const RevenusSysteme = () => {
  const { toast } = useToast();
  
  // System revenue data (state for dynamic updates)
  const [systemData, setSystemData] = useState({
    orangeMoney: {
      subscriptions: 450000,
      purchases: 280000
    },
    mpesa: {
      subscriptions: 350000,
      purchases: 220000
    }
  });

  // Withdrawal dialog state
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState<"orange" | "mpesa">("orange");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calculate totals
  const totalOrangeMoney = systemData.orangeMoney.subscriptions + systemData.orangeMoney.purchases;
  const totalMpesa = systemData.mpesa.subscriptions + systemData.mpesa.purchases;
  const totalSubscriptions = systemData.orangeMoney.subscriptions + systemData.mpesa.subscriptions;
  const totalPurchases = systemData.orangeMoney.purchases + systemData.mpesa.purchases;
  
  // System revenue calculations
  const subscriptionRevenue = totalSubscriptions * 0.25; // 25% for subscriptions
  const purchaseRevenue = totalPurchases * 0.10; // 10% for purchases
  const totalSystemRevenue = subscriptionRevenue + purchaseRevenue;
  
  // Dime calculation (10% of total system revenue)
  const dime = totalSystemRevenue * 0.10;
  const netSystemRevenue = totalSystemRevenue - dime;

  // Per payment method calculations
  const orangeSystemRevenue = (systemData.orangeMoney.subscriptions * 0.25) + (systemData.orangeMoney.purchases * 0.10);
  const orangeDime = orangeSystemRevenue * 0.10;
  const orangeNetRevenue = orangeSystemRevenue - orangeDime;

  const mpesaSystemRevenue = (systemData.mpesa.subscriptions * 0.25) + (systemData.mpesa.purchases * 0.10);
  const mpesaDime = mpesaSystemRevenue * 0.10;
  const mpesaNetRevenue = mpesaSystemRevenue - mpesaDime;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CD', { style: 'decimal' }).format(amount) + ' FC';
  };

  const validatePhone = (phone: string) => {
    return /^0\d{9}$/.test(phone);
  };

  const getSelectedMethodNetBalance = () => {
    return withdrawMethod === 'orange' ? orangeNetRevenue : mpesaNetRevenue;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    const amount = parseFloat(withdrawAmount);
    const methodNetBalance = getSelectedMethodNetBalance();

    if (!recipientName.trim()) {
      newErrors.recipientName = "Le nom du destinataire est obligatoire";
    } else if (recipientName.trim().length < 3) {
      newErrors.recipientName = "Le nom doit contenir au moins 3 caractères";
    }

    if (!withdrawAmount) {
      newErrors.amount = "Le montant est obligatoire";
    } else if (isNaN(amount) || amount <= 0) {
      newErrors.amount = "Veuillez entrer un montant valide supérieur à 0";
    } else if (amount > methodNetBalance) {
      newErrors.amount = `Montant supérieur au solde net disponible (${formatCurrency(methodNetBalance)})`;
    } else if (amount < 1000) {
      newErrors.amount = "Le montant minimum de retrait est de 1 000 FC";
    }

    if (!phoneNumber) {
      newErrors.phone = "Le numéro de téléphone est obligatoire";
    } else if (!validatePhone(phoneNumber)) {
      newErrors.phone = "Format invalide. Utilisez le format: 0XXXXXXXXX (10 chiffres)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSystemWithdraw = () => {
    if (!validateForm()) return;

    const amount = parseFloat(withdrawAmount);
    const methodNetBalance = getSelectedMethodNetBalance();
    
    // Calculate how much to reduce from the balances
    const ratio = amount / methodNetBalance;
    
    setSystemData(prev => {
      if (withdrawMethod === 'orange') {
        return {
          ...prev,
          orangeMoney: {
            subscriptions: Math.max(0, prev.orangeMoney.subscriptions - (amount / 0.25 * 0.6)),
            purchases: Math.max(0, prev.orangeMoney.purchases - (amount / 0.10 * 0.4))
          }
        };
      } else {
        return {
          ...prev,
          mpesa: {
            subscriptions: Math.max(0, prev.mpesa.subscriptions - (amount / 0.25 * 0.6)),
            purchases: Math.max(0, prev.mpesa.purchases - (amount / 0.10 * 0.4))
          }
        };
      }
    });
    
    setIsWithdrawOpen(false);
    resetForm();
    
    toast({
      title: "Retrait système effectué",
      description: `Retrait de ${formatCurrency(amount)} vers ${recipientName} via ${withdrawMethod === 'orange' ? 'Orange Money' : 'M-Pesa'} traité avec succès.`,
    });
  };

  const resetForm = () => {
    setWithdrawAmount("");
    setPhoneNumber("");
    setRecipientName("");
    setErrors({});
  };

  const openWithdrawDialog = () => {
    resetForm();
    setIsWithdrawOpen(true);
  };

  // Chart data
  const paymentMethodData = [
    { name: "Orange Money", value: totalOrangeMoney, color: "hsl(24 100% 50%)" },
    { name: "M-Pesa", value: totalMpesa, color: "hsl(142 71% 45%)" },
  ];

  const revenueDistributionData = [
    { name: "Abonnements (25%)", value: subscriptionRevenue, color: "hsl(217 91% 60%)" },
    { name: "Achats (10%)", value: purchaseRevenue, color: "hsl(142 71% 45%)" },
  ];

  const monthlyData = [
    { month: "Jan", orangeMoney: 120000, mpesa: 95000 },
    { month: "Fév", orangeMoney: 135000, mpesa: 88000 },
    { month: "Mar", orangeMoney: 148000, mpesa: 102000 },
    { month: "Avr", orangeMoney: 142000, mpesa: 98000 },
    { month: "Mai", orangeMoney: 168000, mpesa: 115000 },
    { month: "Jun", orangeMoney: 155000, mpesa: 108000 },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in w-full overflow-x-hidden">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Revenus du Système</h1>
        <p className="text-muted-foreground text-sm mt-1">Vue d'ensemble des comptes et répartition des revenus</p>
      </div>

      {/* Payment Methods Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Orange Money */}
        <Card className="bg-gradient-to-br from-orange-500/10 via-orange-500/5 to-transparent border-orange-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="p-2 rounded-lg bg-orange-500/20">
                <Smartphone className="w-5 h-5 text-orange-500" />
              </div>
              Orange Money
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">Solde Total</span>
              <span className="text-2xl sm:text-3xl font-bold text-orange-500">{formatCurrency(totalOrangeMoney)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-background/50">
                <p className="text-xs text-muted-foreground">Abonnements</p>
                <p className="text-lg font-semibold text-foreground">{formatCurrency(systemData.orangeMoney.subscriptions)}</p>
              </div>
              <div className="p-3 rounded-lg bg-background/50">
                <p className="text-xs text-muted-foreground">Achats Œuvres</p>
                <p className="text-lg font-semibold text-foreground">{formatCurrency(systemData.orangeMoney.purchases)}</p>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
              <p className="text-xs text-muted-foreground">Revenu Net Système</p>
              <p className="text-xl font-bold text-orange-500">{formatCurrency(orangeNetRevenue)}</p>
            </div>
          </CardContent>
        </Card>

        {/* M-Pesa */}
        <Card className="bg-gradient-to-br from-green-500/10 via-green-500/5 to-transparent border-green-500/20 shadow-md">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="p-2 rounded-lg bg-green-500/20">
                <Wallet className="w-5 h-5 text-green-500" />
              </div>
              M-Pesa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground text-sm">Solde Total</span>
              <span className="text-2xl sm:text-3xl font-bold text-green-500">{formatCurrency(totalMpesa)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-background/50">
                <p className="text-xs text-muted-foreground">Abonnements</p>
                <p className="text-lg font-semibold text-foreground">{formatCurrency(systemData.mpesa.subscriptions)}</p>
              </div>
              <div className="p-3 rounded-lg bg-background/50">
                <p className="text-xs text-muted-foreground">Achats Œuvres</p>
                <p className="text-lg font-semibold text-foreground">{formatCurrency(systemData.mpesa.purchases)}</p>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
              <p className="text-xs text-muted-foreground">Revenu Net Système</p>
              <p className="text-xl font-bold text-green-500">{formatCurrency(mpesaNetRevenue)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Percentage Cards */}
        <div className="space-y-4">
          <Card className="bg-card border-border shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-info/10">
                  <Percent className="w-6 h-6 text-info" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground">Revenus Abonnements</p>
                  <p className="text-xs text-info">25% du total</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Base: {formatCurrency(totalSubscriptions)}</span>
                </div>
                <p className="text-2xl font-bold text-info">{formatCurrency(subscriptionRevenue)}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-success/10">
                  <Percent className="w-6 h-6 text-success" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground">Revenus Achats Œuvres</p>
                  <p className="text-xs text-success">10% du total</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Base: {formatCurrency(totalPurchases)}</span>
                </div>
                <p className="text-2xl font-bold text-success">{formatCurrency(purchaseRevenue)}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-destructive/10">
                  <Heart className="w-6 h-6 text-destructive" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground">Dîme</p>
                  <p className="text-xs text-destructive">10% du revenu système</p>
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Base: {formatCurrency(totalSystemRevenue)}</span>
                </div>
                <p className="text-2xl font-bold text-destructive">{formatCurrency(dime)}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Distribution Chart */}
        <Card className="bg-card border-border shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Calculator className="w-5 h-5 text-primary" />
              Répartition des Revenus
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentMethodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {paymentMethodData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--foreground))'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-2">
                  {paymentMethodData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-xs text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {revenueDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        color: 'hsl(var(--foreground))'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex justify-center gap-4 mt-2">
                  {revenueDistributionData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-xs text-muted-foreground">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Total System Revenue with Withdrawal Button */}
      <Card className="bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border-primary/20 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PiggyBank className="w-5 h-5 text-primary" />
            Résumé Revenu Système
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            <div className="text-center p-4 rounded-xl bg-background/50">
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <span className="text-sm text-muted-foreground">Revenu Brut Système</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-primary">{formatCurrency(totalSystemRevenue)}</p>
              <p className="text-xs text-muted-foreground mt-1">25% abonnements + 10% achats</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-background/50">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Heart className="w-5 h-5 text-destructive" />
                <span className="text-sm text-muted-foreground">Dîme (10%)</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-destructive">-{formatCurrency(dime)}</p>
              <p className="text-xs text-muted-foreground mt-1">10% du revenu système</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-success/10 border border-success/20">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Wallet className="w-5 h-5 text-success" />
                <span className="text-sm text-muted-foreground">Solde Net Système</span>
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-success">{formatCurrency(netSystemRevenue)}</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                <ArrowUpRight className="w-3 h-3 text-success" />
                <span className="text-xs text-success">Disponible</span>
              </div>
            </div>
          </div>
          
          <Button 
            onClick={openWithdrawDialog} 
            className="w-full mt-4"
            size="lg"
          >
            <ArrowDownCircle className="h-4 w-4 mr-2" />
            Effectuer un retrait système
          </Button>
        </CardContent>
      </Card>

      {/* Monthly Chart */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-foreground">Évolution par Moyen de Paiement</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))'
                  }}
                />
                <Bar dataKey="orangeMoney" name="Orange Money" fill="hsl(24 100% 50%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="mpesa" name="M-Pesa" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Details Table */}
      <Card className="bg-card border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-foreground">Détails de Répartition</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full">
            <div className="min-w-[500px]">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">Source</th>
                    <th className="text-right py-3 px-4 text-muted-foreground text-sm font-medium">Montant Total</th>
                    <th className="text-right py-3 px-4 text-muted-foreground text-sm font-medium">Pourcentage</th>
                    <th className="text-right py-3 px-4 text-muted-foreground text-sm font-medium">Revenu Système</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4 text-foreground">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-info/10 text-info">Abonnements</Badge>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-foreground">{formatCurrency(totalSubscriptions)}</td>
                    <td className="py-3 px-4 text-right text-info font-medium">25%</td>
                    <td className="py-3 px-4 text-right text-success font-bold">{formatCurrency(subscriptionRevenue)}</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4 text-foreground">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-success/10 text-success">Achats Œuvres</Badge>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-foreground">{formatCurrency(totalPurchases)}</td>
                    <td className="py-3 px-4 text-right text-success font-medium">10%</td>
                    <td className="py-3 px-4 text-right text-success font-bold">{formatCurrency(purchaseRevenue)}</td>
                  </tr>
                  <tr className="border-b border-border bg-muted/30">
                    <td className="py-3 px-4 text-foreground font-medium">Total Brut Système</td>
                    <td className="py-3 px-4 text-right text-foreground">{formatCurrency(totalSubscriptions + totalPurchases)}</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">-</td>
                    <td className="py-3 px-4 text-right text-primary font-bold">{formatCurrency(totalSystemRevenue)}</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4 text-foreground">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-destructive/10 text-destructive">Dîme</Badge>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-foreground">{formatCurrency(totalSystemRevenue)}</td>
                    <td className="py-3 px-4 text-right text-destructive font-medium">10%</td>
                    <td className="py-3 px-4 text-right text-destructive font-bold">-{formatCurrency(dime)}</td>
                  </tr>
                  <tr className="bg-success/10">
                    <td className="py-3 px-4 text-foreground font-bold">Solde Net Système</td>
                    <td className="py-3 px-4 text-right text-foreground">-</td>
                    <td className="py-3 px-4 text-right text-muted-foreground">-</td>
                    <td className="py-3 px-4 text-right text-success font-bold text-lg">{formatCurrency(netSystemRevenue)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Dialog de retrait système - Formulaire amélioré */}
      <Dialog open={isWithdrawOpen} onOpenChange={setIsWithdrawOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ArrowDownCircle className="w-5 h-5 text-primary" />
              Retrait du compte système
            </DialogTitle>
            <DialogDescription>
              Transférez les fonds du système vers un compte mobile money
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-5 py-4">
            {/* Affichage des soldes */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-gradient-to-br from-muted/50 to-transparent rounded-xl border border-border">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">Solde Net Total</p>
                <p className="text-xl font-bold text-primary">{formatCurrency(netSystemRevenue)}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">
                  Solde {withdrawMethod === 'orange' ? 'Orange Money' : 'M-Pesa'}
                </p>
                <p className={`text-xl font-bold ${withdrawMethod === 'orange' ? 'text-orange-500' : 'text-green-500'}`}>
                  {formatCurrency(getSelectedMethodNetBalance())}
                </p>
              </div>
            </div>
            
            {/* Compte source */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Compte source *</Label>
              <Select value={withdrawMethod} onValueChange={(value: "orange" | "mpesa") => {
                setWithdrawMethod(value);
                setErrors({});
              }}>
                <SelectTrigger className="h-12 bg-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="orange">
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-orange-500/10">
                        <Smartphone className="h-4 w-4 text-orange-500" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium">Orange Money</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(orangeNetRevenue)} disponible</p>
                      </div>
                    </div>
                  </SelectItem>
                  <SelectItem value="mpesa">
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-lg bg-green-500/10">
                        <Wallet className="h-4 w-4 text-green-500" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium">M-Pesa</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(mpesaNetRevenue)} disponible</p>
                      </div>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Nom du destinataire */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Nom du destinataire *</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Ex: raphael sam"
                  value={recipientName}
                  onChange={(e) => {
                    setRecipientName(e.target.value);
                    if (errors.recipientName) setErrors({ ...errors, recipientName: "" });
                  }}
                  className={`h-12 pl-10 bg-background border-border ${errors.recipientName ? 'border-destructive' : ''}`}
                />
              </div>
              {errors.recipientName && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.recipientName}</p>}
            </div>
            
            {/* Montant */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Montant (FC) *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Entrez le montant"
                  value={withdrawAmount}
                  onChange={(e) => {
                    setWithdrawAmount(e.target.value);
                    if (errors.amount) setErrors({ ...errors, amount: "" });
                  }}
                  className={`h-12 pl-10 bg-background border-border ${errors.amount ? 'border-destructive' : ''}`}
                />
              </div>
              {errors.amount && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.amount}</p>}
              <p className="text-xs text-muted-foreground">
                Minimum: 1 000 FC • Maximum: <span className={`font-medium ${withdrawMethod === 'orange' ? 'text-orange-500' : 'text-green-500'}`}>
                  {formatCurrency(getSelectedMethodNetBalance())}
                </span>
              </p>
            </div>
            
            {/* Numéro de téléphone */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Numéro de téléphone destinataire *</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="0XXXXXXXXX"
                  value={phoneNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setPhoneNumber(value);
                    if (errors.phone) setErrors({ ...errors, phone: "" });
                  }}
                  className={`h-12 pl-10 bg-background border-border ${errors.phone ? 'border-destructive' : ''}`}
                />
              </div>
              {errors.phone && <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.phone}</p>}
              <p className="text-xs text-muted-foreground">Format: 10 chiffres commençant par 0</p>
            </div>
          </div>
          
          <DialogFooter className="flex-col sm:flex-row gap-2 pt-2">
            <Button variant="outline" onClick={() => setIsWithdrawOpen(false)} className="w-full sm:w-auto">
              Annuler
            </Button>
            <Button onClick={handleSystemWithdraw} className="w-full sm:w-auto bg-primary hover:bg-primary/90">
              <ArrowDownCircle className="w-4 h-4 mr-2" />
              Confirmer le retrait
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RevenusSysteme;
