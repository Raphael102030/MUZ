import { useState } from "react";
import { 
  Users, 
  Music, 
  TrendingUp,
  Headphones,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Eye
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

// Données de démonstration
const statsCards = [
  { 
    title: "Total Artistes", 
    value: "248", 
    change: "+12%", 
    trend: "up",
    icon: Users,
    color: "primary"
  },
  { 
    title: "Œuvres Publiées", 
    value: "1,847", 
    change: "+23%", 
    trend: "up",
    icon: Music,
    color: "accent"
  },
  { 
    title: "Revenus du Mois", 
    value: "12,450 FC", 
    change: "+8%", 
    trend: "up",
    icon: TrendingUp,
    color: "success"
  },
  { 
    title: "Auditeurs Actifs", 
    value: "5,234", 
    change: "-3%", 
    trend: "down",
    icon: Headphones,
    color: "info"
  },
  { 
    title: "Abonnements Actifs", 
    value: "186", 
    change: "+5%", 
    trend: "up",
    icon: CreditCard,
    color: "warning"
  },
  { 
    title: "Ventes du Jour", 
    value: "890 FC", 
    change: "+15%", 
    trend: "up",
    icon: TrendingUp,
    color: "primary"
  },
];

const initialRevenueData = [
  { name: "Jan", revenus: 4000, ventes: 2400 },
  { name: "Fév", revenus: 3000, ventes: 1398 },
  { name: "Mar", revenus: 5000, ventes: 3800 },
  { name: "Avr", revenus: 2780, ventes: 3908 },
  { name: "Mai", revenus: 1890, ventes: 4800 },
  { name: "Jun", revenus: 2390, ventes: 3800 },
  { name: "Jul", revenus: 3490, ventes: 4300 },
];

const initialRecentArtists = [
  { id: 1, name: "DJ Fally", email: "fally@email.com", songs: 12, status: "actif" as const },
  { id: 2, name: "Koffi Olomide", email: "koffi@email.com", songs: 45, status: "actif" as const },
  { id: 3, name: "Innoss'B", email: "innoss@email.com", songs: 8, status: "suspendu" as const },
  { id: 4, name: "Gaz Mawete", email: "gaz@email.com", songs: 23, status: "actif" as const },
  { id: 5, name: "Tayc", email: "tayc@email.com", songs: 15, status: "actif" as const },
];

const initialRecentTransactions = [
  { id: 1, artist: "DJ Fally", amount: "250 FC", type: "paiement", date: "2024-01-15" },
  { id: 2, artist: "Koffi Olomide", amount: "180 FC", type: "abonnement", date: "2024-01-14" },
  { id: 3, artist: "Gaz Mawete", amount: "95 FC", type: "paiement", date: "2024-01-14" },
  { id: 4, artist: "Tayc", amount: "320 FC", type: "paiement", date: "2024-01-13" },
];

const Dashboard = () => {
  const [revenueData] = useState(initialRevenueData);
  const [recentArtists] = useState(initialRecentArtists);
  const [recentTransactions] = useState(initialRecentTransactions);

  const getStatusBadge = (status: "actif" | "suspendu") => {
    if (status === "actif") {
      return <Badge className="bg-success/10 text-success border-success/20 hover:bg-success/20">Actif</Badge>;
    }
    return <Badge className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20">Suspendu</Badge>;
  };

  return (
    <div className="space-y-6 animate-fade-in w-full overflow-x-hidden">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1">Vue d'ensemble de votre plateforme MUZIKA</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsCards.map((stat, index) => (
          <Card key={index} className="bg-card border-border shadow-sm card-hover">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <div className="flex items-center gap-1">
                    {stat.trend === "up" ? (
                      <ArrowUpRight className="w-4 h-4 text-success" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4 text-destructive" />
                    )}
                    <span className={`text-sm font-medium ${stat.trend === "up" ? "text-success" : "text-destructive"}`}>
                      {stat.change}
                    </span>
                    <span className="text-xs text-muted-foreground">vs mois dernier</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-primary/10 shadow-sm">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground">Évolution des Revenus</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenus" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(142 71% 45%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(142 71% 45%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
                  <XAxis dataKey="name" stroke="hsl(215 16% 47%)" fontSize={12} />
                  <YAxis stroke="hsl(215 16% 47%)" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(0 0% 100%)', 
                      border: '1px solid hsl(214 32% 91%)',
                      borderRadius: '8px',
                      color: 'hsl(222 47% 11%)',
                      boxShadow: '0 4px 6px -1px hsl(222 47% 11% / 0.1)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenus" 
                    stroke="hsl(142 71% 45%)" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorRevenus)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Sales Chart */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground">Ventes par Mois</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
                  <XAxis dataKey="name" stroke="hsl(215 16% 47%)" fontSize={12} />
                  <YAxis stroke="hsl(215 16% 47%)" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(0 0% 100%)', 
                      border: '1px solid hsl(214 32% 91%)',
                      borderRadius: '8px',
                      color: 'hsl(222 47% 11%)',
                      boxShadow: '0 4px 6px -1px hsl(222 47% 11% / 0.1)'
                    }}
                  />
                  <Bar dataKey="ventes" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Artists */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground">Artistes Récents</CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Nom</TableHead>
                    <TableHead className="text-muted-foreground">Chansons</TableHead>
                    <TableHead className="text-muted-foreground">Statut</TableHead>
                    <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentArtists.map((artist) => (
                    <TableRow key={artist.id} className="border-border">
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">{artist.name}</p>
                          <p className="text-sm text-muted-foreground">{artist.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground">{artist.songs}</TableCell>
                      <TableCell>{getStatusBadge(artist.status)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="w-4 h-4 mr-2" />
                              Voir détails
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

        {/* Recent Transactions */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground">Transactions Récentes</CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Artiste</TableHead>
                    <TableHead className="text-muted-foreground">Montant</TableHead>
                    <TableHead className="text-muted-foreground">Type</TableHead>
                    <TableHead className="text-muted-foreground">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.map((tx) => (
                    <TableRow key={tx.id} className="border-border">
                      <TableCell className="font-medium text-foreground">{tx.artist}</TableCell>
                      <TableCell className="text-success font-medium">{tx.amount}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-border text-muted-foreground">
                          {tx.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{tx.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;