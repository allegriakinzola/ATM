"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  MapPin, 
  Clock, 
  CreditCard,
  Search,
  Navigation,
  Info
} from "lucide-react";
import Navbar from "../components/navbare";
import Footer from "../components/footer";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Rediriger selon le rôle de l'utilisateur
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user) {
      // Rediriger les admins vers /admin et les opérateurs vers /operateur
      if (session.user.role === "ADMIN") {
        router.push("/admin");
        return;
      } else if (session.user.role === "OPERATOR") {
        router.push("/operateur");
        return;
      }
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!session?.user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenue sur WAPI-ATM 👋
          </h2>
          <p className="text-gray-600">
            Trouvez facilement les distributeurs automatiques près de chez vous.
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ATM Disponibles</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">150+</div>
              <p className="text-xs text-muted-foreground">Dans votre région</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Service 24h/24</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24/7</div>
              <p className="text-xs text-muted-foreground">Accès permanent</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sécurisé</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">100%</div>
              <p className="text-xs text-muted-foreground">Transactions sécurisées</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className="h-5 w-5 mr-2" />
                Rechercher un ATM
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Trouvez le distributeur automatique le plus proche de votre position.
              </p>
              <Button className="w-full">
                <Navigation className="h-4 w-4 mr-2" />
                Localiser les ATM
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Info className="h-5 w-5 mr-2" />
                Informations utiles
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span>Frais de retrait: Gratuit pour les clients</span>
                </div>
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                  <span>Limite de retrait: €500 par jour</span>
                </div>
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                  <span>Support client: 24h/24 7j/7</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Services disponibles */}
        <Card>
          <CardHeader>
            <CardTitle>Services disponibles</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <CreditCard className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <h3 className="font-medium">Retrait d'espèces</h3>
                <p className="text-sm text-gray-500">Retirez de l'argent facilement</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <MapPin className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-medium">Consultation de solde</h3>
                <p className="text-sm text-gray-500">Vérifiez votre solde</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Clock className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                <h3 className="font-medium">Historique</h3>
                <p className="text-sm text-gray-500">Consultez vos transactions</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <Navigation className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                <h3 className="font-medium">Localisation</h3>
                <p className="text-sm text-gray-500">Trouvez l'ATM le plus proche</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}