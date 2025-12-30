import { NavLink, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Package, 
  Headphones, 
  DollarSign,
  ChevronLeft,
  Disc3,
  X,
  Building2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  isOpen: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
  onToggle: () => void;
}

const navItems = [
  { path: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { path: "/artistes", label: "Artistes", icon: Users },
  { path: "/abonnements", label: "Abonnements", icon: CreditCard },
  { path: "/inventaire", label: "Inventaire", icon: Package },
  { path: "/auditeurs", label: "Auditeurs", icon: Headphones },
  { path: "/revenus", label: "Revenus Admin", icon: DollarSign },
  { path: "/revenus-systeme", label: "Revenus Système", icon: Building2 },
];

const Sidebar = ({ isOpen, mobileOpen, onMobileClose, onToggle }: SidebarProps) => {
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={onMobileClose}
        />
      )}
      
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-screen bg-card border-r border-border transition-all duration-300 flex flex-col",
          "shadow-xl",
          "lg:translate-x-0",
          isOpen ? "lg:w-64" : "lg:w-20",
          "w-72 sm:w-80",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="h-16 sm:h-18 flex items-center justify-between px-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg icon-container">
              <Disc3 className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
            </div>
            {(isOpen || mobileOpen) && (
              <span className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                MUZIKA
              </span>
            )}
          </div>
          
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden text-muted-foreground hover:text-foreground hover:bg-muted"
            onClick={onMobileClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 sm:py-6 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onMobileClose}
                className={cn(
                  "flex items-center gap-3 px-3 sm:px-4 py-3 sm:py-3.5 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110",
                )} />
                {(isOpen || mobileOpen) && (
                  <span className="font-medium truncate text-sm sm:text-base">{item.label}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse button - Desktop only */}
        <div className="hidden lg:block p-3 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="w-full justify-center text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <ChevronLeft className={cn(
              "w-5 h-5 transition-transform duration-300",
              !isOpen && "rotate-180"
            )} />
          </Button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
