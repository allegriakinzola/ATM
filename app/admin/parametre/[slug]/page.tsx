"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter 
} from "@/components/ui/dialog";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  getProvinceBySlug,
  createCommune,
  updateCommune,
  deleteCommune,
  type Province,
  type Commune
} from "@/lib/actions/locations/locations";
import { 
  MapPin, 
  Plus, 
  Edit, 
  Trash2, 
  ArrowLeft,
  Home,
  Building,
  Search
} from "lucide-react";
import { toast } from "sonner";

export default function ProvinceDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [province, setProvince] = useState<Province | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // États pour les modales
  const [isCommuneDialogOpen, setIsCommuneDialogOpen] = useState(false);
  const [editingCommune, setEditingCommune] = useState<Commune | null>(null);
  
  // États pour les formulaires
  const [communeForm, setCommuneForm] = useState({ name: "", code: "" });

  useEffect(() => {
    if (status === "loading") return;
    
    if (!session || session.user.role !== "ADMIN") {
      router.push("/");
      return;
    }
    
    loadProvince();
  }, [session, status, router, slug]);

  const loadProvince = async () => {
    try {
      setLoading(true);
      console.log("Chargement de la province avec slug:", slug);
      const provinceData = await getProvinceBySlug(slug);
      console.log("Données reçues:", provinceData);
      if (!provinceData) {
        console.error("Province non trouvée pour le slug:", slug);
        toast.error("Province non trouvée");
        // Temporairement désactiver la redirection pour déboguer
        // router.push("/admin/parametre");
        return;
      }
      setProvince(provinceData);
      console.log("Province définie avec succès:", provinceData.name);
    } catch (error) {
      console.error("Erreur lors du chargement de la province:", error);
      toast.error("Erreur lors du chargement de la province");
      // Temporairement désactiver la redirection pour déboguer
      // router.push("/admin/parametre");
    } finally {
      setLoading(false);
    }
  };

  // Gestion des communes
  const handleCreateCommune = async () => {
    try {
      if (!province || !communeForm.name || !communeForm.code) {
        toast.error("Veuillez remplir tous les champs");
        return;
      }
      
      await createCommune({
        ...communeForm,
        provinceId: province.id
      });
      toast.success("Commune créée avec succès");
      setCommuneForm({ name: "", code: "" });
      setIsCommuneDialogOpen(false);
      loadProvince();
    } catch (error) {
      toast.error("Erreur lors de la création de la commune");
    }
  };

  const handleUpdateCommune = async () => {
    try {
      if (!editingCommune || !communeForm.name || !communeForm.code) {
        toast.error("Veuillez remplir tous les champs");
        return;
      }
      
      await updateCommune(editingCommune.id, {
        ...communeForm,
        provinceId: province!.id
      });
      toast.success("Commune mise à jour avec succès");
      setEditingCommune(null);
      setCommuneForm({ name: "", code: "" });
      setIsCommuneDialogOpen(false);
      loadProvince();
    } catch (error) {
      toast.error("Erreur lors de la mise à jour de la commune");
    }
  };

  const handleDeleteCommune = async (id: string) => {
    try {
      await deleteCommune(id);
      toast.success("Commune supprimée avec succès");
      loadProvince();
    } catch (error) {
      toast.error("Erreur lors de la suppression de la commune");
    }
  };

  const openEditCommuneDialog = (commune: Commune) => {
    setEditingCommune(commune);
    setCommuneForm({ 
      name: commune.name, 
      code: commune.code
    });
    setIsCommuneDialogOpen(true);
  };

  const resetCommuneDialog = () => {
    setEditingCommune(null);
    setCommuneForm({ name: "", code: "" });
    setIsCommuneDialogOpen(false);
  };

  // Filtrer les communes selon la recherche
  const filteredCommunes = province?.communes.filter(commune =>
    commune.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    commune.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session || session.user.role !== "ADMIN" || !province) {
    return null;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* En-tête avec navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => router.push("/admin/parametre")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <Building className="h-8 w-8 text-blue-600" />
              {province.name}
            </h1>
            <p className="text-gray-600 mt-1">
              Gestion des communes • {province.communes.length} commune(s)
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="text-lg px-3 py-1">
          {province.code}
        </Badge>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Communes</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{province.communes.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Communes Filtrées</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredCommunes.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Province</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{province.name}</div>
            <p className="text-xs text-muted-foreground">{province.code}</p>
          </CardContent>
        </Card>
      </div>

      {/* Barre de recherche et actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher une commune..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <Dialog open={isCommuneDialogOpen} onOpenChange={setIsCommuneDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetCommuneDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter Commune
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCommune ? "Modifier la Commune" : "Ajouter une Commune"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Province</Label>
                <Input
                  value={`${province.name} (${province.code})`}
                  disabled
                  className="bg-gray-50"
                />
              </div>
              <div>
                <Label htmlFor="commune-name">Nom de la Commune</Label>
                <Input
                  id="commune-name"
                  value={communeForm.name}
                  onChange={(e) => setCommuneForm({ ...communeForm, name: e.target.value })}
                  placeholder="Ex: Gombe"
                />
              </div>
              <div>
                <Label htmlFor="commune-code">Code Commune</Label>
                <Input
                  id="commune-code"
                  value={communeForm.code}
                  onChange={(e) => setCommuneForm({ ...communeForm, code: e.target.value })}
                  placeholder="Ex: KIN01-GOL"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={resetCommuneDialog}>
                Annuler
              </Button>
              <Button onClick={editingCommune ? handleUpdateCommune : handleCreateCommune}>
                {editingCommune ? "Mettre à jour" : "Créer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Liste des communes */}
      {filteredCommunes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCommunes.map((commune) => (
            <Card key={commune.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-green-600" />
                    <div>
                      <CardTitle className="text-base">{commune.name}</CardTitle>
                      <Badge variant="outline" className="text-xs mt-1">
                        {commune.code}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEditCommuneDialog(commune)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="ghost">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Supprimer la Commune</AlertDialogTitle>
                          <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer la commune "{commune.name}" ? 
                            Cette action ne peut pas être annulée.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteCommune(commune.id)}>
                            Supprimer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-sm text-gray-600">
                  <p>Province: {province.name}</p>
                  <p>Code: {commune.code}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? "Aucune commune trouvée" : "Aucune commune dans cette province"}
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm 
                ? `Aucune commune ne correspond à "${searchTerm}"`
                : "Commencez par ajouter une commune à cette province."
              }
            </p>
            {!searchTerm && (
              <Button onClick={() => setIsCommuneDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter votre première commune
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
