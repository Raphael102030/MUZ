import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, createContext, useContext } from "react";

// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Artistes from "./pages/Artistes";
import Abonnements from "./pages/Abonnements";
import Inventaire from "./pages/Inventaire";
import Auditeurs from "./pages/Auditeurs";
import Revenus from "./pages/Revenus";
import RevenusSysteme from "./pages/RevenusSysteme";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

// Layout
import AdminLayout from "./components/layout/AdminLayout";

const queryClient = new QueryClient();

// Auth Context
interface User {
  name: string;
  email: string;
  role: string;
  phone?: string;
  avatar?: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string, name?: string) => boolean;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  login: () => false,
  logout: () => {},
  updateProfile: () => {},
});

export const useAuth = () => useContext(AuthContext);

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const login = (email: string, password: string, name?: string) => {
    if (email && password.length >= 4) {
      setIsAuthenticated(true);
      const userName = name || email.split('@')[0];
      setUser({ 
        name: userName, 
        email, 
        role: "Administrateur",
        phone: ""
      });
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
  };

  const updateProfile = (data: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...data });
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, updateProfile }}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
              <Route path="/signup" element={!isAuthenticated ? <Signup /> : <Navigate to="/dashboard" />} />
              
              <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
              <Route element={isAuthenticated ? <AdminLayout /> : <Navigate to="/login" />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/artistes" element={<Artistes />} />
                <Route path="/abonnements" element={<Abonnements />} />
                <Route path="/inventaire" element={<Inventaire />} />
                <Route path="/auditeurs" element={<Auditeurs />} />
                <Route path="/revenus" element={<Revenus />} />
                <Route path="/revenus-systeme" element={<RevenusSysteme />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </AuthContext.Provider>
  );
};

export default App;
