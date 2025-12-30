import { useRef, useState } from "react";
import { 
  Printer, 
  FileText, 
  Users, 
  Music, 
  TrendingUp,
  Edit,
  Trash2,
  Calendar,
  Download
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
import { Label } from "@/components/ui/label";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useToast } from "@/hooks/use-toast";

interface TopArtist {
  id: number;
  name: string;
  ventes: number;
  revenus: number;
}

interface RecentSale {
  id: number;
  title: string;
  artist: string;
  buyer: string;
  price: number;
  date: string;
}

// Sample data
const initialSalesData = [
  { month: "Jan", ventes: 4000, revenus: 240000 },
  { month: "Fév", ventes: 3000, revenus: 139800 },
  { month: "Mar", ventes: 5000, revenus: 380000 },
  { month: "Avr", ventes: 2780, revenus: 390800 },
  { month: "Mai", ventes: 1890, revenus: 480000 },
  { month: "Jun", ventes: 2390, revenus: 380000 },
];

const categoryData = [
  { name: "Audio", value: 65, color: "hsl(142 71% 45%)" },
  { name: "Vidéo", value: 25, color: "hsl(217 91% 60%)" },
  { name: "Album", value: 10, color: "hsl(38 92% 50%)" },
];

const initialTopArtists: TopArtist[] = [
  { id: 1, name: "Ferre Gola", ventes: 1456, revenus: 1200000 },
  { id: 2, name: "Koffi Olomide", ventes: 892, revenus: 850000 },
  { id: 3, name: "Gaz Mawete", ventes: 234, revenus: 210000 },
  { id: 4, name: "Tayc", ventes: 198, revenus: 180000 },
  { id: 5, name: "DJ Fally", ventes: 156, revenus: 125000 },
];

const initialMonthlyStats = [
  { metric: "Total Artistes", value: "248", change: "+12%" },
  { metric: "Œuvres Publiées", value: "1,847", change: "+23%" },
  { metric: "Ventes du Mois", value: "3,456", change: "+15%" },
  { metric: "Revenus du Mois", value: "1,245,000 FC", change: "+8%" },
  { metric: "Auditeurs Actifs", value: "5,234", change: "-3%" },
  { metric: "Abonnements Actifs", value: "186", change: "+5%" },
];

const initialRecentSales: RecentSale[] = [
  { id: 1, title: "Juste un peu d'amour", artist: "Ferre Gola", buyer: "Jean M.", price: 1990, date: "2024-01-15" },
  { id: 2, title: "Droit chemin", artist: "Koffi Olomide", buyer: "Marie K.", price: 1990, date: "2024-01-15" },
  { id: 3, title: "Yo na ngai", artist: "Gaz Mawete", buyer: "Pierre L.", price: 990, date: "2024-01-14" },
  { id: 4, title: "N'oublie jamais", artist: "Tayc", buyer: "Sophie N.", price: 1990, date: "2024-01-14" },
  { id: 5, title: "Liputa", artist: "Innoss'B", buyer: "David K.", price: 990, date: "2024-01-13" },
];

const Inventaire = () => {
  const printRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const [salesData] = useState(initialSalesData);
  const [topArtists, setTopArtists] = useState<TopArtist[]>(initialTopArtists);
  const [recentSales, setRecentSales] = useState<RecentSale[]>(initialRecentSales);
  const [monthlyStats] = useState(initialMonthlyStats);
  
  // Edit artist modal
  const [isEditArtistOpen, setIsEditArtistOpen] = useState(false);
  const [selectedArtist, setSelectedArtist] = useState<TopArtist | null>(null);
  const [artistForm, setArtistForm] = useState({ name: "", ventes: 0, revenus: 0 });
  
  // Edit sale modal
  const [isEditSaleOpen, setIsEditSaleOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<RecentSale | null>(null);
  const [saleForm, setSaleForm] = useState({ title: "", artist: "", buyer: "", price: 0, date: "" });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-CD', { style: 'decimal' }).format(amount) + ' FC';
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=900,width=1200');
    if (!printWindow) return;

    const currentDate = new Date().toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Rapport MUZIKA - ${new Date().toLocaleDateString()}</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
              padding: 0; 
              color: #1f2937;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              min-height: 100vh;
            }
            .container {
              max-width: 900px;
              margin: 40px auto;
              background: white;
              border-radius: 24px;
              box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
              overflow: hidden;
            }
            .header { 
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              color: white;
              padding: 40px;
              text-align: center;
              position: relative;
            }
            .header::before {
              content: '';
              position: absolute;
              top: 0; left: 0; right: 0; bottom: 0;
              background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
            }
            .logo {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 12px;
              margin-bottom: 16px;
              position: relative;
              z-index: 1;
            }
            .logo-icon {
              width: 56px;
              height: 56px;
              background: linear-gradient(135deg, #22c55e, #16a34a);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 28px;
              box-shadow: 0 4px 14px rgba(34, 197, 94, 0.4);
            }
            .logo-text { 
              font-size: 36px; 
              font-weight: 700; 
              letter-spacing: 2px;
            }
            .report-title {
              font-size: 20px;
              font-weight: 300;
              opacity: 0.9;
              position: relative;
              z-index: 1;
            }
            .date-badge {
              display: inline-block;
              background: rgba(255,255,255,0.1);
              padding: 10px 24px;
              border-radius: 30px;
              margin-top: 20px;
              font-size: 14px;
              position: relative;
              z-index: 1;
              backdrop-filter: blur(10px);
            }
            .content { padding: 40px; }
            .stats-grid { 
              display: grid; 
              grid-template-columns: repeat(3, 1fr); 
              gap: 20px; 
              margin-bottom: 40px;
            }
            .stat-card { 
              background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
              padding: 24px; 
              border-radius: 16px; 
              text-align: center;
              border: 1px solid #e9ecef;
              transition: transform 0.2s;
            }
            .stat-icon {
              width: 48px;
              height: 48px;
              margin: 0 auto 12px;
              border-radius: 12px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 24px;
            }
            .stat-icon.revenue { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
            .stat-icon.artists { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); }
            .stat-icon.sales { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
            .stat-icon.growth { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
            .stat-icon.users { background: linear-gradient(135deg, #ec4899 0%, #db2777 100%); }
            .stat-icon.sub { background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); }
            .stat-value { 
              font-size: 24px; 
              font-weight: 700; 
              color: #1a1a2e;
              margin-bottom: 4px;
            }
            .stat-label { 
              color: #6b7280; 
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .stat-change {
              font-size: 11px;
              margin-top: 6px;
              padding: 2px 8px;
              border-radius: 12px;
              display: inline-block;
            }
            .stat-change.positive { background: #d1fae5; color: #059669; }
            .stat-change.negative { background: #fee2e2; color: #dc2626; }
            .section { margin-bottom: 32px; }
            .section-header {
              display: flex;
              align-items: center;
              gap: 12px;
              margin-bottom: 20px;
              padding-bottom: 12px;
              border-bottom: 2px solid #e9ecef;
            }
            .section-icon {
              width: 40px;
              height: 40px;
              background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
              border-radius: 12px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 20px;
            }
            .section-title {
              font-size: 18px;
              font-weight: 600;
              color: #1a1a2e;
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            }
            th { 
              background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
              color: white;
              padding: 16px 20px;
              text-align: left;
              font-weight: 600;
              font-size: 13px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            td { 
              border-bottom: 1px solid #e9ecef;
              padding: 14px 20px;
              font-size: 14px;
            }
            tr:nth-child(even) { background: #f8f9fa; }
            tr:hover { background: #f1f3f5; }
            .rank-badge {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              width: 32px;
              height: 32px;
              border-radius: 50%;
              font-weight: 700;
              font-size: 14px;
            }
            .rank-1 { background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); color: white; }
            .rank-2 { background: linear-gradient(135deg, #94a3b8 0%, #64748b 100%); color: white; }
            .rank-3 { background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; }
            .rank-other { background: #e5e7eb; color: #6b7280; }
            .amount { 
              color: #22c55e; 
              font-weight: 600;
            }
            .badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 500;
            }
            .badge-success { background: #d1fae5; color: #059669; }
            .badge-info { background: #dbeafe; color: #2563eb; }
            .summary-box {
              background: linear-gradient(135deg, #22c55e10, #16a34a10);
              border: 2px solid #22c55e30;
              border-radius: 16px;
              padding: 24px;
              margin: 24px 0;
              display: flex;
              align-items: center;
              gap: 20px;
            }
            .summary-icon {
              width: 56px;
              height: 56px;
              background: linear-gradient(135deg, #22c55e, #16a34a);
              border-radius: 16px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 28px;
            }
            .summary-content { flex: 1; }
            .summary-title {
              font-size: 14px;
              color: #6b7280;
              margin-bottom: 4px;
            }
            .summary-value {
              font-size: 28px;
              font-weight: 700;
              color: #22c55e;
            }
            .footer {
              background: #f8f9fa;
              padding: 24px 40px;
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-top: 1px solid #e9ecef;
            }
            .footer-logo {
              display: flex;
              align-items: center;
              gap: 10px;
              color: #6b7280;
              font-size: 14px;
            }
            .footer-logo span:first-child {
              width: 28px;
              height: 28px;
              background: linear-gradient(135deg, #22c55e, #16a34a);
              border-radius: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 14px;
            }
            .footer-text {
              color: #9ca3af;
              font-size: 12px;
            }
            @media print { 
              body { 
                background: white;
                padding: 0;
              }
              .container {
                margin: 0;
                box-shadow: none;
                border-radius: 0;
              }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">
                <div class="logo-icon">♪</div>
                <span class="logo-text">MUZIKA</span>
              </div>
              <div class="report-title">📊 Rapport d'Inventaire Complet</div>
              <div class="date-badge">📅 ${currentDate}</div>
            </div>
            
            <div class="content">
              <div class="stats-grid">
                ${monthlyStats.map((stat, i) => `
                  <div class="stat-card">
                    <div class="stat-icon ${['revenue', 'artists', 'sales', 'growth', 'users', 'sub'][i] || 'revenue'}">
                      ${['💰', '👥', '🎵', '📈', '👁️', '⭐'][i] || '📊'}
                    </div>
                    <div class="stat-value">${stat.value}</div>
                    <div class="stat-label">${stat.metric}</div>
                    <div class="stat-change ${stat.change.startsWith('+') ? 'positive' : 'negative'}">${stat.change}</div>
                  </div>
                `).join('')}
              </div>

              <div class="summary-box">
                <div class="summary-icon">💰</div>
                <div class="summary-content">
                  <div class="summary-title">Revenus Totaux Générés</div>
                  <div class="summary-value">${formatCurrency(topArtists.reduce((sum, a) => sum + a.revenus, 0))}</div>
                </div>
              </div>
              
              <div class="section">
                <div class="section-header">
                  <div class="section-icon">⭐</div>
                  <span class="section-title">Top Artistes</span>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Rang</th>
                      <th>Artiste</th>
                      <th>Ventes</th>
                      <th>Revenus</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${topArtists.map((artist, index) => `
                      <tr>
                        <td>
                          <span class="rank-badge ${index < 3 ? `rank-${index + 1}` : 'rank-other'}">${index + 1}</span>
                        </td>
                        <td><strong>${artist.name}</strong></td>
                        <td>${artist.ventes.toLocaleString()}</td>
                        <td class="amount">${formatCurrency(artist.revenus)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              
              <div class="section">
                <div class="section-header">
                  <div class="section-icon">🛒</div>
                  <span class="section-title">Ventes Récentes</span>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Titre</th>
                      <th>Artiste</th>
                      <th>Acheteur</th>
                      <th>Prix</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentSales.map(sale => `
                      <tr>
                        <td><strong>${sale.title}</strong></td>
                        <td>${sale.artist}</td>
                        <td><span class="badge badge-info">${sale.buyer}</span></td>
                        <td class="amount">${formatCurrency(sale.price)}</td>
                        <td>${new Date(sale.date).toLocaleDateString('fr-FR')}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div class="footer">
              <div class="footer-logo">
                <span>♪</span>
                <span>MUZIKA - Plateforme de Musique en Ligne</span>
              </div>
              <div class="footer-text">© ${new Date().getFullYear()} Tous droits réservés</div>
            </div>
          </div>
          <script>
            window.onload = function() { 
              setTimeout(function() { window.print(); }, 500);
            }
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  // Artist CRUD
  const openEditArtist = (artist: TopArtist) => {
    setSelectedArtist(artist);
    setArtistForm({ name: artist.name, ventes: artist.ventes, revenus: artist.revenus });
    setIsEditArtistOpen(true);
  };

  const handleEditArtist = () => {
    if (!selectedArtist) return;
    setTopArtists(topArtists.map(a => 
      a.id === selectedArtist.id 
        ? { ...a, name: artistForm.name, ventes: artistForm.ventes, revenus: artistForm.revenus }
        : a
    ));
    setIsEditArtistOpen(false);
    toast({ title: "Succès", description: "Artiste modifié avec succès" });
  };

  const handleDeleteArtist = (id: number) => {
    setTopArtists(topArtists.filter(a => a.id !== id));
    toast({ title: "Succès", description: "Artiste supprimé" });
  };

  // Sale CRUD
  const openEditSale = (sale: RecentSale) => {
    setSelectedSale(sale);
    setSaleForm({ title: sale.title, artist: sale.artist, buyer: sale.buyer, price: sale.price, date: sale.date });
    setIsEditSaleOpen(true);
  };

  const handleEditSale = () => {
    if (!selectedSale) return;
    setRecentSales(recentSales.map(s => 
      s.id === selectedSale.id 
        ? { ...s, ...saleForm }
        : s
    ));
    setIsEditSaleOpen(false);
    toast({ title: "Succès", description: "Vente modifiée avec succès" });
  };

  const handleDeleteSale = (id: number) => {
    setRecentSales(recentSales.filter(s => s.id !== id));
    toast({ title: "Succès", description: "Vente supprimée" });
  };

  return (
    <div className="space-y-6 animate-fade-in w-full overflow-x-hidden" ref={printRef}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground">Inventaire & Rapports</h1>
          <p className="text-muted-foreground mt-1 text-sm">Vue d'ensemble des données du système</p>
        </div>
        <Button onClick={handlePrint} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md no-print w-full sm:w-auto">
          <Printer className="w-4 h-4 mr-2" />
          Imprimer le rapport
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {monthlyStats.map((stat, index) => (
          <Card key={index} className="bg-card border-border shadow-sm">
            <CardContent className="p-3 sm:p-4 text-center">
              <p className="text-lg sm:text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.metric}</p>
              <p className={`text-xs mt-1 ${stat.change.startsWith('+') ? 'text-success' : 'text-destructive'}`}>
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Sales Trend */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2 text-sm sm:text-base">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Évolution des Ventes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorVentes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(142 71% 45%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(142 71% 45%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" />
                  <XAxis dataKey="month" stroke="hsl(215 16% 47%)" fontSize={12} />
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
                    dataKey="ventes" 
                    stroke="hsl(142 71% 45%)" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorVentes)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2 text-sm sm:text-base">
              <Music className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Répartition par Catégorie
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(0 0% 100%)', 
                      border: '1px solid hsl(214 32% 91%)',
                      borderRadius: '8px',
                      color: 'hsl(222 47% 11%)',
                      boxShadow: '0 4px 6px -1px hsl(222 47% 11% / 0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Top Artists */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2 text-sm sm:text-base">
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Top Artistes
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Rang</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Artiste</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Ventes</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Revenus</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm text-right no-print">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topArtists.map((artist, index) => (
                    <TableRow key={artist.id} className="border-border">
                      <TableCell className="font-medium text-foreground text-sm">#{index + 1}</TableCell>
                      <TableCell className="text-foreground text-sm">{artist.name}</TableCell>
                      <TableCell className="text-foreground text-sm">{artist.ventes.toLocaleString()}</TableCell>
                      <TableCell className="text-success font-medium text-sm">{formatCurrency(artist.revenus)}</TableCell>
                      <TableCell className="text-right no-print">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEditArtist(artist)} className="h-8 w-8">
                            <Edit className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteArtist(artist.id)} className="h-8 w-8">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2 text-sm sm:text-base">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Ventes Récentes
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Titre</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Artiste</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm">Prix</TableHead>
                    <TableHead className="text-muted-foreground text-xs sm:text-sm text-right no-print">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentSales.map((sale) => (
                    <TableRow key={sale.id} className="border-border">
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground text-sm">{sale.title}</p>
                          <p className="text-xs text-muted-foreground">{sale.buyer}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground text-sm">{sale.artist}</TableCell>
                      <TableCell className="text-success font-medium text-sm">{formatCurrency(sale.price)}</TableCell>
                      <TableCell className="text-right no-print">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEditSale(sale)} className="h-8 w-8">
                            <Edit className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDeleteSale(sale.id)} className="h-8 w-8">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Artist Dialog */}
      <Dialog open={isEditArtistOpen} onOpenChange={setIsEditArtistOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-[95vw] sm:max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle>Modifier l'artiste</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Modifiez les statistiques de l'artiste
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input
                value={artistForm.name}
                onChange={(e) => setArtistForm({ ...artistForm, name: e.target.value })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>Ventes</Label>
              <Input
                type="number"
                value={artistForm.ventes}
                onChange={(e) => setArtistForm({ ...artistForm, ventes: parseInt(e.target.value) || 0 })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>Revenus (FC)</Label>
              <Input
                type="number"
                value={artistForm.revenus}
                onChange={(e) => setArtistForm({ ...artistForm, revenus: parseInt(e.target.value) || 0 })}
                className="bg-input border-border"
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsEditArtistOpen(false)} className="w-full sm:w-auto">Annuler</Button>
            <Button onClick={handleEditArtist} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Sale Dialog */}
      <Dialog open={isEditSaleOpen} onOpenChange={setIsEditSaleOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-[95vw] sm:max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle>Modifier la vente</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Modifiez les détails de la vente
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Titre</Label>
              <Input
                value={saleForm.title}
                onChange={(e) => setSaleForm({ ...saleForm, title: e.target.value })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>Artiste</Label>
              <Input
                value={saleForm.artist}
                onChange={(e) => setSaleForm({ ...saleForm, artist: e.target.value })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>Acheteur</Label>
              <Input
                value={saleForm.buyer}
                onChange={(e) => setSaleForm({ ...saleForm, buyer: e.target.value })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>Prix (FC)</Label>
              <Input
                type="number"
                value={saleForm.price}
                onChange={(e) => setSaleForm({ ...saleForm, price: parseInt(e.target.value) || 0 })}
                className="bg-input border-border"
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={saleForm.date}
                onChange={(e) => setSaleForm({ ...saleForm, date: e.target.value })}
                className="bg-input border-border"
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsEditSaleOpen(false)} className="w-full sm:w-auto">Annuler</Button>
            <Button onClick={handleEditSale} className="bg-primary hover:bg-primary/90 w-full sm:w-auto">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Inventaire;