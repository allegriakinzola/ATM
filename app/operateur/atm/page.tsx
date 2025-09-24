"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2, MapPin, Settings, Activity } from "lucide-react";
import { toast } from "sonner";
import { getOperatorAtms, createAtm, updateAtm, deleteAtm } from "@/lib/actions/atm/atm";
import { getCommunes } from "@/lib/actions/locations/locations";

interface Atm {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  status: string;
  model?: string;
  serialNumber?: string;
  installDate?: Date;
  commune: {
    id: string;
    name: string;
    code: string;
    province: {
      name: string;
      code: string;
    };
  };
}

interface Commune {
  id: string;
  name: string;
  code: string;
  province: {
    name: string;
    code: string;
  };
}

export default function OperatorAtmPage() {
  const { data: session, status } = useSession();
  const [atms, setAtms] = useState<Atm[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingAtm, setEditingAtm] = useState<Atm | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    latitude: "",
    longitude: "",
    communeId: "",
    model: "",
    serialNumber: "",
    installDate: "",
  });

  // Redirect if not authenticated or not an operator
  useEffect(() => {
    if (status === "unauthenticated") {
      redirect("/auth/signin");
    }
    if (session?.user?.role !== "OPERATOR") {
      redirect("/");
    }
  }, [session, status]);

  // Load ATMs and communes
  useEffect(() => {
    if (session?.user?.role === "OPERATOR") {
      loadData();
    }
  }, [session]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [atmsResult, communesResult] = await Promise.all([
        getOperatorAtms(),
        getCommunes()
      ]);

      if (atmsResult.success) {
        setAtms(atmsResult.atms || []);
      } else {
        toast.error(atmsResult.error || "Erreur lors du chargement des ATM");
      }

      if (communesResult) {
        setCommunes(communesResult);
      }
    } catch (error) {
      toast.error("Erreur lors du chargement des données");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      address: "",
      latitude: "",
      longitude: "",
      communeId: "",
      model: "",
      serialNumber: "",
      installDate: "",
    });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      const result = await createAtm({
        name: formData.name,
        address: formData.address,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        communeId: formData.communeId,
        model: formData.model || undefined,
        serialNumber: formData.serialNumber || undefined,
        installDate: formData.installDate ? new Date(formData.installDate) : undefined,
      });

      if (result.success) {
        toast.success("ATM créé avec succès");
        setIsCreateDialogOpen(false);
        resetForm();
        loadData();
      } else {
        toast.error(result.error || "Erreur lors de la création");
      }
    } catch (error) {
      toast.error("Erreur lors de la création de l'ATM");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !editingAtm) return;

    try {
      setIsSubmitting(true);
      const result = await updateAtm(editingAtm.id, {
        name: formData.name,
        address: formData.address,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        communeId: formData.communeId,
        model: formData.model || undefined,
        serialNumber: formData.serialNumber || undefined,
        installDate: formData.installDate ? new Date(formData.installDate) : undefined,
      });

      if (result.success) {
        toast.success("ATM modifié avec succès");
        setIsEditDialogOpen(false);
        setEditingAtm(null);
        resetForm();
        loadData();
      } else {
        toast.error(result.error || "Erreur lors de la modification");
      }
    } catch (error) {
      toast.error("Erreur lors de la modification de l'ATM");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (atmId: string) => {
    try {
      const result = await deleteAtm(atmId);
      if (result.success) {
        toast.success("ATM supprimé avec succès");
        loadData();
      } else {
        toast.error(result.error || "Erreur lors de la suppression");
      }
    } catch (error) {
      toast.error("Erreur lors de la suppression de l'ATM");
    }
  };

  const openEditDialog = (atm: Atm) => {
    setEditingAtm(atm);
    setFormData({
      name: atm.name,
      address: atm.address,
      latitude: atm.latitude.toString(),
      longitude: atm.longitude.toString(),
      communeId: atm.commune.id,
      model: atm.model || "",
      serialNumber: atm.serialNumber || "",
      installDate: atm.installDate ? new Date(atm.installDate).toISOString().split('T')[0] : "",
    });
    setIsEditDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      ACTIVE: { label: "Actif", variant: "default" as const },
      MAINTENANCE: { label: "Maintenance", variant: "secondary" as const },
      OUT_OF_ORDER: { label: "Hors service", variant: "destructive" as const },
      INACTIVE: { label: "Inactif", variant: "outline" as const },
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.INACTIVE;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Gestion des ATM</h1>
          <p className="text-muted-foreground">
            Gérez vos distributeurs automatiques de billets
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Nouvel ATM
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Créer un nouvel ATM</DialogTitle>
              <DialogDescription>
                Ajoutez un nouveau distributeur automatique de billets à votre réseau.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom de l'ATM *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="ATM Centre-Ville"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commune">Commune *</Label>
                  <Select
                    value={formData.communeId}
                    onValueChange={(value) => setFormData({ ...formData, communeId: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une commune" />
                    </SelectTrigger>
                    <SelectContent>
                      {communes.map((commune) => (
                        <SelectItem key={commune.id} value={commune.id}>
                          {commune.name} - {commune.province.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Adresse *</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Avenue des Aviateurs, Gombe"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude *</Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    placeholder="-4.3317"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude *</Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    placeholder="15.3139"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="model">Modèle</Label>
                  <Input
                    id="model"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    placeholder="NCR SelfServ 84"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="serialNumber">Numéro de série</Label>
                  <Input
                    id="serialNumber"
                    value={formData.serialNumber}
                    onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                    placeholder="NCR-001-2024"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="installDate">Date d'installation</Label>
                <Input
                  id="installDate"
                  type="date"
                  value={formData.installDate}
                  onChange={(e) => setFormData({ ...formData, installDate: e.target.value })}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Création..." : "Créer l'ATM"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Liste des ATM */}
      <div className="grid gap-4">
        {atms.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Activity className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun ATM trouvé</h3>
              <p className="text-muted-foreground text-center mb-4">
                Vous n'avez pas encore d'ATM enregistré. Commencez par en créer un.
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Créer mon premier ATM
              </Button>
            </CardContent>
          </Card>
        ) : (
          atms.map((atm) => (
            <Card key={atm.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      {atm.name}
                    </CardTitle>
                    <CardDescription>
                      {atm.commune.name}, {atm.commune.province.name}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(atm.status)}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(atm)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Supprimer l'ATM</AlertDialogTitle>
                          <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer l'ATM "{atm.name}" ? 
                            Cette action est irréversible.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(atm.id)}>
                            Supprimer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Adresse</p>
                    <p className="text-muted-foreground">{atm.address}</p>
                  </div>
                  <div>
                    <p className="font-medium">Coordonnées</p>
                    <p className="text-muted-foreground">
                      {atm.latitude.toFixed(4)}, {atm.longitude.toFixed(4)}
                    </p>
                  </div>
                  {atm.model && (
                    <div>
                      <p className="font-medium">Modèle</p>
                      <p className="text-muted-foreground">{atm.model}</p>
                    </div>
                  )}
                  {atm.serialNumber && (
                    <div>
                      <p className="font-medium">N° de série</p>
                      <p className="text-muted-foreground">{atm.serialNumber}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Dialog d'édition */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Modifier l'ATM</DialogTitle>
            <DialogDescription>
              Modifiez les informations de votre distributeur automatique.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nom de l'ATM *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="ATM Centre-Ville"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-commune">Commune *</Label>
                <Select
                  value={formData.communeId}
                  onValueChange={(value) => setFormData({ ...formData, communeId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une commune" />
                  </SelectTrigger>
                  <SelectContent>
                    {communes.map((commune) => (
                      <SelectItem key={commune.id} value={commune.id}>
                        {commune.name} - {commune.province.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-address">Adresse *</Label>
              <Textarea
                id="edit-address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="123 Avenue des Aviateurs, Gombe"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-latitude">Latitude *</Label>
                <Input
                  id="edit-latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                  placeholder="-4.3317"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-longitude">Longitude *</Label>
                <Input
                  id="edit-longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                  placeholder="15.3139"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-model">Modèle</Label>
                <Input
                  id="edit-model"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  placeholder="NCR SelfServ 84"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-serialNumber">Numéro de série</Label>
                <Input
                  id="edit-serialNumber"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  placeholder="NCR-001-2024"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-installDate">Date d'installation</Label>
              <Input
                id="edit-installDate"
                type="date"
                value={formData.installDate}
                onChange={(e) => setFormData({ ...formData, installDate: e.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Modification..." : "Modifier l'ATM"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
