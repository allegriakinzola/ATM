"use client";

import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  Shield,
  Building2,
  CreditCard,
  Wrench,
  FileText,
  MapPin,
  Activity,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  userRole?: "ADMIN" | "OPERATOR";
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ userRole, isOpen = true, onClose }: SidebarProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  
  const role = userRole || session?.user?.role || "ADMIN";

  const adminMenuItems = [
    {
      title: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      description: "Vue d'ensemble"
    },
    {
      title: "Utilisateurs",
      href: "/admin/users",
      icon: Users,
      description: "Gestion des utilisateurs"
    },
    // {
    //   title: "Rapports",
    //   href: "/admin/reports",
    //   icon: BarChart3,
    //   description: "Analyses et statistiques"
    // },
    // {
    //   title: "Sécurité",
    //   href: "/admin/security",
    //   icon: Shield,
    //   description: "Logs et alertes"
    // },
    {
      title: "Paramètres",
      href: "/admin/parametre",
      icon: Settings,
      description: "Configuration système"
    }
  ];

  const operatorMenuItems = [
    {
      title: "Dashboard",
      href: "/operateur",
      icon: LayoutDashboard,
      description: "Vue d'ensemble"
    },
    {
      title: "ATM",
      href: "/operateur/atm",
      icon: Building2,
      description: "Gestion des ATM"
    },
    {
      title: "Transactions",
      href: "/operateur/transactions",
      icon: CreditCard,
      description: "Historique des transactions"
    },
    {
      title: "Maintenance",
      href: "/operateur/maintenance",
      icon: Wrench,
      description: "Maintenance et réparations"
    },
    {
      title: "Rapports",
      href: "/operateur/reports",
      icon: FileText,
      description: "Rapports d'activité"
    },
    {
      title: "Localisation",
      href: "/operateur/locations",
      icon: MapPin,
      description: "Carte des ATM"
    }
  ];

  const menuItems = role === "ADMIN" ? adminMenuItems : operatorMenuItems;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 flex flex-col bg-gray-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-gray-800 px-4">
          <div className="flex items-center space-x-2">
            <Activity className="h-8 w-8 text-blue-400" />
            <div>
              <h2 className="text-lg font-semibold text-white">
                {role === "ADMIN" ? "Admin Panel" : "Opérateur"}
              </h2>
              <p className="text-xs text-gray-400">WAPI-ATM</p>
            </div>
          </div>
          
          {/* Close button for mobile */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-2 py-4">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center rounded-md px-2 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-gray-800 text-white"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              )}
            >
              <item.icon
                className={cn(
                  "mr-3 h-5 w-5 flex-shrink-0",
                  isActive ? "text-blue-400" : "text-gray-400 group-hover:text-white"
                )}
              />
              <div className="flex flex-col">
                <span>{item.title}</span>
                <span className="text-xs text-gray-500 group-hover:text-gray-300">
                  {item.description}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-800 p-4">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {session?.user?.name?.[0]?.toUpperCase() || "U"}
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {session?.user?.name || "Utilisateur"}
            </p>
            <p className="text-xs text-gray-400 truncate">
              {role === "ADMIN" ? "Administrateur" : "Opérateur"}
            </p>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}