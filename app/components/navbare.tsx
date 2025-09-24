"use client";

import { Button } from "@/components/ui/button";
import { CreditCard, LogOut, User } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <CreditCard className="h-8 w-8" />
            <h1 className="text-xl font-semibold">WAPI-ATM</h1>
          </div>
          <nav className="flex items-center space-x-8">
            <Button variant="ghost" className="text-sm font-medium">Accueil</Button>
            <Button variant="ghost" className="text-sm font-medium">Carte</Button>
            <Button variant="ghost" className="text-sm font-medium">Favoris</Button>
            
            {status === "loading" ? (
              <Button size="sm" disabled className="bg-gray-300">
                Chargement...
              </Button>
            ) : session ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">{session.user?.name}</span>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="border-gray-300 hover:bg-gray-50"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Déconnexion
                </Button>
              </div>
            ) : (
              <Button size="sm" className="bg-black hover:bg-gray-800 text-white">
                <a href="/login">Connexion</a>
              </Button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}