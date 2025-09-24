"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MapPin, Clock, Filter, ArrowRight, Banknote } from "lucide-react";
import { useState } from "react";
import Navbar from "@/app/components/navbare";
import Footer from "@/app/components/footer";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  
  // Données factices pour les ATM à proximité
  const nearbyATMs = [
    { id: 1, name: "ATM BCME", distance: "0.5 km", status: "Ouvert", address: "123 Rue Principale", bank: "BCME" },
    { id: 2, name: "ATM ATB", distance: "0.8 km", status: "Ouvert", address: "456 Avenue Centrale", bank: "ATB" },
    { id: 3, name: "ATM BNA", distance: "1.2 km", status: "Fermé", address: "789 Boulevard Secondaire", bank: "BNA" },
    { id: 4, name: "ATM BIAT", distance: "1.5 km", status: "Ouvert", address: "321 Place de la République", bank: "BIAT" },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Section héro style Vercel */}
      <section className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl font-bold tracking-tight mb-6">
              Trouvez le distributeur le plus proche
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
              Localisez instantanément les guichets automatiques autour de vous. 
              Simple, rapide et toujours à jour.
            </p>
            
            {/* Barre de recherche */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  className="w-full h-14 pl-12 pr-4 text-lg border-2 border-gray-200 focus:border-black focus-visible:ring-0 rounded-lg"
                  placeholder="Entrez une adresse, une ville..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button 
                  className="absolute right-2 top-2 h-10 px-6 bg-black hover:bg-gray-800 text-white"
                  size="sm"
                >
                  Rechercher
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section des résultats */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs defaultValue="list" className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold mb-2">Distributeurs à proximité</h2>
                <p className="text-gray-600">{nearbyATMs.length} distributeurs trouvés</p>
              </div>
              <div className="flex items-center space-x-4">
                <TabsList className="bg-white border">
                  <TabsTrigger value="list" className="data-[state=active]:bg-black data-[state=active]:text-white">
                    Liste
                  </TabsTrigger>
                  <TabsTrigger value="map" className="data-[state=active]:bg-black data-[state=active]:text-white">
                    Carte
                  </TabsTrigger>
                </TabsList>
                <Button variant="outline" className="border-gray-300">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtres
                </Button>
              </div>
            </div>

            <TabsContent value="list" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {nearbyATMs.map((atm) => (
                  <Card key={atm.id} className="bg-white border border-gray-200 hover:shadow-lg transition-all duration-200 hover:border-gray-300">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Banknote className="h-5 w-5 text-gray-600" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-semibold">{atm.name}</CardTitle>
                            <p className="text-sm text-gray-500">{atm.bank}</p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          atm.status === "Ouvert" 
                            ? "bg-green-100 text-green-700" 
                            : "bg-red-100 text-red-700"
                        }`}>
                          {atm.status}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          <span>{atm.address}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="h-4 w-4 mr-2" />
                          <span>24h/24 - 7j/7</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                          <span className="text-sm font-medium">{atm.distance}</span>
                          <Button size="sm" variant="outline" className="border-gray-300 hover:bg-gray-50">
                            <span className="mr-1">Itinéraire</span>
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="map">
              <Card className="h-[600px] bg-white border border-gray-200">
                <div className="h-full flex items-center justify-center bg-gray-50">
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto">
                      <MapPin className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold">Carte interactive</h3>
                    <p className="text-gray-600 max-w-md">
                      La carte sera intégrée ici pour afficher tous les distributeurs de votre région
                    </p>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
}