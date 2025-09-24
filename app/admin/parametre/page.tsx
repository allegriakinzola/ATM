"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  getProvinces, 
  createProvince, 
  updateProvince, 
  deleteProvince,
  createCommune,
  updateCommune,
  deleteCommune,
  getLocationStats,
  type Province,
  type Commune
} from "@/lib/actions/locations/locations";
import { createSlug } from "@/lib/utils/slug";
import { 
  MapPin, 
  Plus, 
  Edit, 
  Trash2, 
  Settings,
  BarChart3,
  Building,
  Home,
  Search,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";

export default function ParametrePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [stats, setStats] = useState({ provinces: 0, communes: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // États pour les modales
  const [isProvinceDialogOpen, setIsProvinceDialogOpen] = useState(false);
  const [isCommuneDialogOpen, setIsCommuneDialogOpen] = useState(false);
  const [editingProvince, setEditingProvince] = useState<Province | null>(null);
  const [editingCommune, setEditingCommune] = useState<Commune | null>(null);
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>("");
  
  // États pour les formulaires
  const [provinceForm, setProvinceForm] = useState({ name: "", code: "" });
  const [communeForm, setCommuneForm] = useState({ name: "", code: "", provinceId: "" });

  useEffect(() => {
    if (status === "loading") return;
    
    if (!session || session.user.role !== "ADMIN") {
      router.push("/");
      return;
    }
    
    loadData();
  }, [session, status, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [provincesData, statsData] = await Promise.all([
        getProvinces(),
        getLocationStats()
      ]);
      setProvinces(provincesData);
      setStats(statsData);
    } catch (error) {
      console.error("Erreur lors du chargement:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  // Gestion des provinces
  const handleCreateProvince = async () => {
    try {
      if (!provinceForm.name || !provinceForm.code) {
        toast.error("Veuillez remplir tous les champs");
        return;
      }
      
      await createProvince(provinceForm);
      toast.success("Province créée avec succès");
      setProvinceForm({ name: "", code: "" });
      setIsProvinceDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error("Erreur lors de la création de la province");
    }
  };

  const handleUpdateProvince = async () => {
    try {
      if (!editingProvince || !provinceForm.name || !provinceForm.code) {
        toast.error("Veuillez remplir tous les champs");
        return;
      }
      
      await updateProvince(editingProvince.id, provinceForm);
      toast.success("Province mise à jour avec succès");
      setEditingProvince(null);
      setProvinceForm({ name: "", code: "" });
      setIsProvinceDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error("Erreur lors de la mise à jour de la province");
    }
  };

  const handleDeleteProvince = async (id: string) => {
    try {
      await deleteProvince(id);
      toast.success("Province supprimée avec succès");
      loadData();
    } catch (error) {
      toast.error("Erreur lors de la suppression de la province");
    }
  };

  // Gestion des communes
  const handleCreateCommune = async () => {
    try {
      if (!communeForm.name || !communeForm.code || !communeForm.provinceId) {
        toast.error("Veuillez remplir tous les champs");
        return;
      }
      
      await createCommune(communeForm);
      toast.success("Commune créée avec succès");
      setCommuneForm({ name: "", code: "", provinceId: "" });
      setIsCommuneDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error("Erreur lors de la création de la commune");
    }
  };

  const handleUpdateCommune = async () => {
    try {
      if (!editingCommune || !communeForm.name || !communeForm.code || !communeForm.provinceId) {
        toast.error("Veuillez remplir tous les champs");
        return;
      }
      
      await updateCommune(editingCommune.id, communeForm);
      toast.success("Commune mise à jour avec succès");
      setEditingCommune(null);
      setCommuneForm({ name: "", code: "", provinceId: "" });
      setIsCommuneDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error("Erreur lors de la mise à jour de la commune");
    }
  };

  const handleDeleteCommune = async (id: string) => {
    try {
      await deleteCommune(id);
      toast.success("Commune supprimée avec succès");
      loadData();
    } catch (error) {
      toast.error("Erreur lors de la suppression de la commune");
    }
  };

  const openEditProvinceDialog = (province: Province) => {
    setEditingProvince(province);
    setProvinceForm({ name: province.name, code: province.code });
    setIsProvinceDialogOpen(true);
  };

  const openEditCommuneDialog = (commune: Commune) => {
    setEditingCommune(commune);
    setCommuneForm({ 
      name: commune.name, 
      code: commune.code, 
      provinceId: commune.provinceId 
    });
    setIsCommuneDialogOpen(true);
  };

  const openAddCommuneDialog = (provinceId: string) => {
    setSelectedProvinceId(provinceId);
    setCommuneForm({ name: "", code: "", provinceId });
    setIsCommuneDialogOpen(true);
  };

  const resetProvinceDialog = () => {
    setEditingProvince(null);
    setProvinceForm({ name: "", code: "" });
    setIsProvinceDialogOpen(false);
  };

  const resetCommuneDialog = () => {
    setEditingCommune(null);
    setCommuneForm({ name: "", code: "", provinceId: "" });
    setSelectedProvinceId("");
    setIsCommuneDialogOpen(false);
  };

  // Filtrer les provinces et communes selon la recherche
  const filteredProvinces = provinces.map(province => ({
    ...province,
    communes: province.communes.filter(commune =>
      commune.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(province => 
    province.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    province.communes.length > 0
  );

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session || session.user.role !== "ADMIN") {
    return null;
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Paramètres de Localisation</h1>
          <p className="text-gray-600 mt-1">Gestion des provinces et communes</p>
        </div>
        <div className="flex items-center gap-2">
          <Settings className="h-6 w-6 text-blue-600" />
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Provinces</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.provinces}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Communes</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.communes}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Moyenne</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.provinces > 0 ? Math.round(stats.communes / stats.provinces) : 0}
            </div>
            <p className="text-xs text-muted-foreground">communes/province</p>
          </CardContent>
        </Card>
      </div>

      {/* Barre de recherche */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher une province ou une commune..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions principales */}
      <div className="flex gap-4">
        <Dialog open={isProvinceDialogOpen} onOpenChange={setIsProvinceDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetProvinceDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter Province
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingProvince ? "Modifier la Province" : "Ajouter une Province"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="province-name">Nom de la Province</Label>
                <Input
                  id="province-name"
                  value={provinceForm.name}
                  onChange={(e) => setProvinceForm({ ...provinceForm, name: e.target.value })}
                  placeholder="Ex: Kinshasa"
                />
              </div>
              <div>
                <Label htmlFor="province-code">Code Province</Label>
                <Input
                  id="province-code"
                  value={provinceForm.code}
                  onChange={(e) => setProvinceForm({ ...provinceForm, code: e.target.value })}
                  placeholder="Ex: KIN01"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={resetProvinceDialog}>
                Annuler
              </Button>
              <Button onClick={editingProvince ? handleUpdateProvince : handleCreateProvince}>
                {editingProvince ? "Mettre à jour" : "Créer"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={isCommuneDialogOpen} onOpenChange={setIsCommuneDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" onClick={() => resetCommuneDialog()}>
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
                <Label htmlFor="commune-province">Province</Label>
                <Select
                  value={communeForm.provinceId}
                  onValueChange={(value) => setCommuneForm({ ...communeForm, provinceId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une province" />
                  </SelectTrigger>
                  <SelectContent>
                    {provinces.map((province) => (
                      <SelectItem key={province.id} value={province.id}>
                        {province.name} ({province.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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

      {/* Liste des provinces */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProvinces.map((province) => (
          <Card 
            key={province.id} 
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => router.push(`/admin/parametre/${createSlug(province.name)}`)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-blue-600" />
                  <div>
                    <CardTitle className="text-lg">{province.name}</CardTitle>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {province.code}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEditProvinceDialog(province)}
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
                        <AlertDialogTitle>Supprimer la Province</AlertDialogTitle>
                        <AlertDialogDescription>
                          Êtes-vous sûr de vouloir supprimer la province "{province.name}" ? 
                          Cette action supprimera également toutes les communes associées et ne peut pas être annulée.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteProvince(province.id)}>
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Communes</span>
                  <Badge variant="outline">{province.communes.length}</Badge>
                </div>
                
                {searchTerm && province.communes.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 font-medium">Communes trouvées:</p>
                    {province.communes.slice(0, 3).map((commune) => (
                      <div key={commune.id} className="flex items-center gap-2 text-sm">
                        <Home className="h-3 w-3 text-gray-400" />
                        <span>{commune.name}</span>
                      </div>
                    ))}
                    {province.communes.length > 3 && (
                      <p className="text-xs text-gray-400">
                        +{province.communes.length - 3} autres...
                      </p>
                    )}
                  </div>
                )}
                
                <div className="flex items-center justify-center text-sm text-gray-500 mt-3 pt-2 border-t">
                  <span>Cliquer pour gérer les communes</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {provinces.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucune province configurée
            </h3>
            <p className="text-gray-600 mb-4">
              Commencez par ajouter une province pour organiser vos ATM.
            </p>
            <Button onClick={() => setIsProvinceDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter votre première province
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
