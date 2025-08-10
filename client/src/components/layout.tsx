import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Package, 
  BarChart3, 
  Settings, 
  Menu, 
  X,
  WifiOff
} from "lucide-react";
import { useWebSocket } from "@/hooks/use-websocket";

const navigation = [
  { name: "Pedidos", href: "/orders", icon: Package },
  { name: "Relatórios", href: "/reports", icon: BarChart3 },
  { name: "Configurações", href: "/settings", icon: Settings },
];

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isConnected } = useWebSocket();

  const isActive = (href: string) => {
    if (href === "/orders") {
      return location === "/" || location === "/orders";
    }
    return location === href;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <Package className="w-8 h-8" />
              <h1 className="text-xl font-semibold">Sistema de Gestão de Pedidos</h1>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-6">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.name} href={item.href}>
                    <button
                      className={`flex items-center space-x-1 px-3 py-2 rounded-md transition-colors ${
                        isActive(item.href)
                          ? "bg-white/10"
                          : "hover:bg-white/10"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </button>
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-md hover:bg-white/10"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-primary-700">
            <div className="px-4 py-2 space-y-1">
              {navigation.map((item) => (
                <Link key={item.name} href={item.href}>
                  <button
                    className="block w-full text-left px-3 py-2 rounded-md hover:bg-white/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </button>
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>

      {/* Offline Indicator */}
      {!isConnected && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg">
          <div className="flex items-center space-x-2">
            <WifiOff className="w-5 h-5" />
            <span>Modo Offline</span>
          </div>
        </div>
      )}
    </div>
  );
}
