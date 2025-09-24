"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Clock, 
  CreditCard,
  Settings,
  AlertCircle,
  CheckCircle,
  XCircle,
  Wrench
} from "lucide-react";

export default function OperateurPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Rediriger si non connecté ou pas opérateur
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (session?.user && session.user.role !== "OPERATOR") {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!session?.user || session.user.role !== "OPERATOR") {
    return null;
  }

  return (
    <div className="p-6">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Tableau de Bord Opérateur
          </h1>
          <p className="text-gray-600">
            Surveillez et maintenez les ATM de votre secteur.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ATM Assignés</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">Dans votre secteur</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Opérationnels</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">6</div>
              <p className="text-xs text-muted-foreground">75% disponibilité</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Maintenance</CardTitle>
              <Wrench className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-muted-foreground">Intervention en cours</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hors Service</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-xs text-muted-foreground">Réparation urgente</p>
            </CardContent>
          </Card>
        </div>

        {/* ATM Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* ATM Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                ATM de votre secteur
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "ATM BCME - Centre Ville", status: "Opérationnel", cash: "85%", location: "123 Rue Principale" },
                  { name: "ATM ATB - Gare", status: "Opérationnel", cash: "45%", location: "456 Avenue Centrale" },
                  { name: "ATM BNA - Mall", status: "Maintenance", cash: "0%", location: "789 Boulevard Commercial" },
                  { name: "ATM BIAT - Université", status: "Hors Service", cash: "0%", location: "321 Campus Universitaire" },
                ].map((atm, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{atm.name}</p>
                      <p className="text-sm text-gray-500">{atm.location}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-right mr-2">
                        <p className="text-sm font-medium">Cash: {atm.cash}</p>
                      </div>
                      <Badge variant={
                        atm.status === "Opérationnel" ? "default" : 
                        atm.status === "Maintenance" ? "secondary" : "destructive"
                      }>
                        {atm.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Activités Récentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: "Rechargement cash", atm: "ATM BCME", time: "Il y a 2h", status: "Terminé" },
                  { action: "Maintenance préventive", atm: "ATM ATB", time: "Il y a 4h", status: "Terminé" },
                  { action: "Réparation imprimante", atm: "ATM BNA", time: "Il y a 6h", status: "En cours" },
                  { action: "Diagnostic erreur", atm: "ATM BIAT", time: "Il y a 1j", status: "Planifié" },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-sm text-gray-500">{activity.atm}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant={
                        activity.status === "Terminé" ? "default" : 
                        activity.status === "En cours" ? "secondary" : "outline"
                      }>
                        {activity.status}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Alerts Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2 text-orange-600" />
              Alertes et Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-red-900">ATM BIAT - Université hors service</p>
                  <p className="text-sm text-red-700">Erreur système critique - Intervention requise</p>
                </div>
                <Button size="sm" variant="outline" className="border-red-300">
                  Intervenir
                </Button>
              </div>
              
              <div className="flex items-center p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <AlertCircle className="h-5 w-5 text-orange-600 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-orange-900">ATM ATB - Gare niveau cash faible</p>
                  <p className="text-sm text-orange-700">45% restant - Rechargement recommandé</p>
                </div>
                <Button size="sm" variant="outline" className="border-orange-300">
                  Planifier
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button className="h-16 text-left justify-start" variant="outline">
            <Wrench className="h-6 w-6 mr-3" />
            <div>
              <p className="font-medium">Nouvelle Intervention</p>
              <p className="text-sm text-gray-500">Planifier une maintenance</p>
            </div>
          </Button>

          <Button className="h-16 text-left justify-start" variant="outline">
            <CreditCard className="h-6 w-6 mr-3" />
            <div>
              <p className="font-medium">Rechargement Cash</p>
              <p className="text-sm text-gray-500">Gérer les niveaux de liquidité</p>
            </div>
          </Button>

          <Button className="h-16 text-left justify-start" variant="outline">
            <Settings className="h-6 w-6 mr-3" />
            <div>
              <p className="font-medium">Diagnostic</p>
              <p className="text-sm text-gray-500">Vérifier l'état des ATM</p>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
}
