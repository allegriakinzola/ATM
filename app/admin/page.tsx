"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getAtms, getAtmStats } from "@/lib/actions/atm/atm";
import { 
  User, 
  LogOut, 
  Settings, 
  MapPin, 
  Clock, 
  CreditCard,
  BarChart3,
  Users,
  Shield,
  Bell,
  Database,
  UserCheck,
  UserX,
  AlertTriangle,
  CheckCircle,
  Wrench,
  XCircle
} from "lucide-react";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [atms, setAtms] = useState<any[]>([]);
  const [atmStats, setAtmStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Charger les données des ATM
  useEffect(() => {
    const loadAtmData = async () => {
      if (session?.user && session.user.role === "ADMIN") {
        try {
          const [atmResult, statsResult] = await Promise.all([
            getAtms(),
            getAtmStats()
          ]);
          
          if (atmResult.success) {
            setAtms(atmResult.atms);
          }
          
          if (statsResult.success) {
            setAtmStats(statsResult.stats);
          }
        } catch (error) {
          console.error("Erreur lors du chargement des données ATM:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadAtmData();
  }, [session]);

  // Rediriger si non connecté ou pas admin
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (session?.user && session.user.role !== "ADMIN") {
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

  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }

  return (
    <div className="p-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Bienvenue, {session.user.name?.split(' ')[0]} 👋
          </h2>
          <p className="text-gray-600">
            Gérez vos ATM et surveillez les performances depuis votre panneau d'administration.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total ATM</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{atmStats?.total || 0}</div>
              <p className="text-xs text-muted-foreground">Distributeurs enregistrés</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ATM Actifs</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{atmStats?.active || 0}</div>
              <p className="text-xs text-muted-foreground">En fonctionnement</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Maintenance</CardTitle>
              <Wrench className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{atmStats?.maintenance || 0}</div>
              <p className="text-xs text-muted-foreground">Maintenance en cours</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Hors Service</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{atmStats?.outOfOrder || 0}</div>
              <p className="text-xs text-muted-foreground">Nécessitent réparation</p>
            </CardContent>
          </Card>
        </div>

        {/* ATM Management */}
        <div className="grid grid-cols-1 gap-6 mb-8">
          {/* ATM List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Gestion des ATM
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {atms.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Aucun ATM enregistré</p>
                  ) : (
                    atms.slice(0, 5).map((atm) => (
                      <div key={atm.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{atm.name}</p>
                          <p className="text-sm text-gray-500">{atm.address}</p>
                          <p className="text-xs text-gray-400">
                            {atm.commune.name}, {atm.commune.province.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            Opérateur: {atm.operator.name} ({atm.operator.bankName})
                          </p>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <p className="text-xs text-gray-500">
                              GPS: {atm.latitude.toFixed(4)}, {atm.longitude.toFixed(4)}
                            </p>
                            {atm.model && (
                              <p className="text-xs text-gray-400">Modèle: {atm.model}</p>
                            )}
                          </div>
                          <Badge variant={
                            atm.status === "ACTIVE" ? "default" : 
                            atm.status === "MAINTENANCE" ? "secondary" : 
                            atm.status === "OUT_OF_ORDER" ? "destructive" : "outline"
                          }>
                            {atm.status === "ACTIVE" ? "Actif" :
                             atm.status === "MAINTENANCE" ? "Maintenance" :
                             atm.status === "OUT_OF_ORDER" ? "Hors Service" : "Inactif"}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                  {atms.length > 5 && (
                    <div className="text-center pt-4">
                      <p className="text-sm text-gray-500">
                        Et {atms.length - 5} autres ATM...
                      </p>
                    </div>
                  )}
                </div>
              )}
              <Button className="w-full mt-4" variant="outline">
                Voir tous les ATM
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                ATM à proximité
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "ATM BCME", status: "Actif", distance: "0.5 km" },
                  { name: "ATM ATB", status: "Actif", distance: "0.8 km" },
                  { name: "ATM BNA", status: "Maintenance", distance: "1.2 km" },
                ].map((atm, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{atm.name}</p>
                      <p className="text-sm text-gray-500">{atm.distance}</p>
                    </div>
                    <Badge variant={atm.status === "Actif" ? "default" : "secondary"}>
                      {atm.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Activité récente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { action: "Retrait", amount: "€200", time: "Il y a 5 min", location: "ATM BCME" },
                  { action: "Dépôt", amount: "€500", time: "Il y a 12 min", location: "ATM ATB" },
                  { action: "Consultation", amount: "-", time: "Il y a 18 min", location: "ATM BNA" },
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-sm text-gray-500">{activity.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{activity.amount}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button className="h-16 text-left justify-start" variant="outline">
            <Settings className="h-6 w-6 mr-3" />
            <div>
              <p className="font-medium">Gérer les ATM</p>
              <p className="text-sm text-gray-500">Configuration et maintenance</p>
            </div>
          </Button>

          <Button className="h-16 text-left justify-start" variant="outline">
            <BarChart3 className="h-6 w-6 mr-3" />
            <div>
              <p className="font-medium">Rapports</p>
              <p className="text-sm text-gray-500">Analyses et statistiques</p>
            </div>
          </Button>

          <Button className="h-16 text-left justify-start" variant="outline">
            <Shield className="h-6 w-6 mr-3" />
            <div>
              <p className="font-medium">Sécurité</p>
              <p className="text-sm text-gray-500">Logs et alertes</p>
            </div>
          </Button>
        </div>
    </div>
  );
}
