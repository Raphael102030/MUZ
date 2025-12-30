import { useState } from "react";
import { Bell, Menu, LogOut, User, Settings, X, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/App";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "payment" | "artist" | "subscription" | "system";
}

interface HeaderProps {
  onMenuClick: () => void;
}

const initialNotifications: Notification[] = [
  { id: 1, title: "Nouveau paiement", message: "Paiement de 250 000 FC à DJ Fally effectué", time: "Il y a 5 min", read: false, type: "payment" },
  { id: 2, title: "Nouvel artiste", message: "Tayc vient de s'inscrire sur la plateforme", time: "Il y a 1h", read: false, type: "artist" },
  { id: 3, title: "Abonnement", message: "Nouvel abonné Premium: Jean Dupont", time: "Il y a 2h", read: false, type: "subscription" },
  { id: 4, title: "Système", message: "Mise à jour du système effectuée", time: "Il y a 1 jour", read: true, type: "system" },
  { id: 5, title: "Paiement reçu", message: "Commission de 150 000 FC reçue", time: "Il y a 2 jours", read: true, type: "payment" },
];

const Header = ({ onMenuClick }: HeaderProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const markAsRead = (id: number) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const getNotifTypeColor = (type: Notification["type"]) => {
    switch (type) {
      case "payment": return "bg-success";
      case "artist": return "bg-primary";
      case "subscription": return "bg-accent";
      case "system": return "bg-muted-foreground";
    }
  };

  return (
    <header className="h-14 sm:h-16 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-30 px-3 sm:px-4 flex items-center justify-between shadow-sm">
      {/* Mobile menu button */}
      <Button 
        variant="ghost" 
        size="icon" 
        className="lg:hidden text-muted-foreground hover:text-foreground hover:bg-muted"
        onClick={onMenuClick}
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Spacer for centering on mobile */}
      <div className="flex-1" />

      {/* Right side */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <Popover open={notifOpen} onOpenChange={setNotifOpen}>
          <PopoverTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative text-muted-foreground hover:text-foreground hover:bg-muted h-9 w-9 sm:h-10 sm:w-10"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 sm:top-0.5 sm:right-0.5 min-w-[18px] h-[18px] bg-primary rounded-full text-[10px] font-bold text-primary-foreground flex items-center justify-center px-1">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent 
            align="end" 
            className="w-[calc(100vw-1rem)] sm:w-96 p-0 bg-card border-border shadow-xl z-[100]"
            sideOffset={8}
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-semibold text-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={markAllAsRead}
                  className="text-xs text-primary hover:text-primary/80 h-8"
                >
                  <Check className="w-3 h-3 mr-1" />
                  Tout marquer lu
                </Button>
              )}
            </div>
            <ScrollArea className="h-[300px] sm:h-[350px]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">Aucune notification</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-3 sm:p-4 hover:bg-muted/50 transition-colors ${!notif.read ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex gap-3">
                        <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${getNotifTypeColor(notif.type)}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium truncate ${!notif.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {notif.title}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                {notif.message}
                              </p>
                              <p className="text-[10px] text-muted-foreground/70 mt-1">{notif.time}</p>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {!notif.read && (
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-7 w-7 text-muted-foreground hover:text-primary"
                                  onClick={() => markAsRead(notif.id)}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </Button>
                              )}
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                                onClick={() => deleteNotification(notif.id)}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </PopoverContent>
        </Popover>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2 hover:bg-muted h-9 sm:h-10">
              <Avatar className="w-8 h-8 sm:w-9 sm:h-9 shadow-md">
                <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs sm:text-sm font-semibold">
                  {user?.name?.charAt(0).toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
              <span className="hidden md:block text-sm font-medium text-foreground max-w-[100px] truncate">
                {user?.name || "Admin"}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            align="end" 
            className="w-56 sm:w-64 shadow-xl bg-card border-border z-[100]"
            sideOffset={8}
          >
            <DropdownMenuLabel className="py-3">
              <div className="flex flex-col">
                <span className="font-semibold text-foreground">{user?.name}</span>
                <span className="text-xs text-muted-foreground font-normal truncate">{user?.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem 
              onClick={() => navigate("/profile")} 
              className="cursor-pointer py-2.5 text-foreground hover:bg-muted focus:bg-muted"
            >
              <User className="w-4 h-4 mr-2" />
              Modifier le profil
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => navigate("/profile")}
              className="cursor-pointer py-2.5 text-foreground hover:bg-muted focus:bg-muted"
            >
              <Settings className="w-4 h-4 mr-2" />
              Paramètres
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem 
              onClick={handleLogout} 
              className="text-destructive focus:text-destructive cursor-pointer py-2.5 hover:bg-destructive/10 focus:bg-destructive/10"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
