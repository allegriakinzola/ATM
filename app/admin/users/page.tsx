"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Building2,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Shield
} from "lucide-react";
import { getUsers, registerUser, updateUser, deleteUser } from "@/lib/actions/auth";

interface User {
  id: string;
  name: string | null;
  email: string | null;
  role: "ADMIN" | "OPERATOR";
  status: "ACTIVE" | "INACTIVE";
  bankName: string | null;
  bankCode: string | null;
  bankAddress: string | null;
  bankPhone: string | null;
  bankEmail: string | null;
  licenseNumber: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export default function UsersManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "OPERATOR" as "ADMIN" | "OPERATOR",
    bankName: "",
    bankCode: "",
    bankAddress: "",
    bankPhone: "",
    bankEmail: "",
    licenseNumber: ""
  });

  // Vérification des permissions
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  // Charger les utilisateurs
  useEffect(() => {
    if (status === "authenticated" && session?.user?.role === "ADMIN") {
      loadUsers();
    }
  }, [status, session]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const result = await getUsers();
      if (result.success && result.users) {
        setUsers(result.users);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des utilisateurs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        bankName: formData.bankName || undefined,
        bankCode: formData.bankCode || undefined,
        bankAddress: formData.bankAddress || undefined,
        bankPhone: formData.bankPhone || undefined,
        bankEmail: formData.bankEmail || undefined,
        licenseNumber: formData.licenseNumber || undefined
      });

      if (result.success) {
        setIsAddDialogOpen(false);
        resetForm();
        loadUsers();
      } else {
        alert(result.error || "Erreur lors de la création de l'utilisateur");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la création de l'utilisateur");
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const result = await updateUser({
        userId: selectedUser.id,
        role: formData.role,
        status: selectedUser.status,
        bankName: formData.bankName || undefined,
        bankCode: formData.bankCode || undefined,
        bankAddress: formData.bankAddress || undefined,
        bankPhone: formData.bankPhone || undefined,
        bankEmail: formData.bankEmail || undefined,
        licenseNumber: formData.licenseNumber || undefined
      });

      if (result.success) {
        setIsEditDialogOpen(false);
        setSelectedUser(null);
        resetForm();
        loadUsers();
      } else {
        alert(result.error || "Erreur lors de la mise à jour de l'utilisateur");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la mise à jour de l'utilisateur");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;

    try {
      const result = await deleteUser(userId);
      if (result.success) {
        loadUsers();
      } else {
        alert(result.error || "Erreur lors de la suppression de l'utilisateur");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la suppression de l'utilisateur");
    }
  };

  const handleToggleStatus = async (user: User) => {
    const newStatus = user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const result = await updateUser({
        userId: user.id,
        status: newStatus
      });

      if (result.success) {
        loadUsers();
      } else {
        alert(result.error || "Erreur lors de la mise à jour du statut");
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur lors de la mise à jour du statut");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "OPERATOR",
      bankName: "",
      bankCode: "",
      bankAddress: "",
      bankPhone: "",
      bankEmail: "",
      licenseNumber: ""
    });
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setFormData({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role,
      bankName: user.bankName || "",
      bankCode: user.bankCode || "",
      bankAddress: user.bankAddress || "",
      bankPhone: user.bankPhone || "",
      bankEmail: user.bankEmail || "",
      licenseNumber: user.licenseNumber || ""
    });
    setIsEditDialogOpen(true);
  };

  if (status === "loading" || loading) {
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
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <Users className="h-8 w-8 mr-3" />
              Gestion des Utilisateurs & Opérateurs
            </h1>
            <p className="text-gray-600 mt-2">
              Gérez les utilisateurs et les informations bancaires des opérateurs
            </p>
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un utilisateur
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Ajouter un nouvel utilisateur</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddUser} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Nom complet</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="password">Mot de passe</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="role">Rôle</Label>
                    <Select value={formData.role} onValueChange={(value: "ADMIN" | "OPERATOR") => setFormData({...formData, role: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Administrateur</SelectItem>
                        <SelectItem value="OPERATOR">Opérateur</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {formData.role === "OPERATOR" && (
                  <>
                    <div className="border-t pt-4">
                      <h3 className="text-lg font-medium mb-4 flex items-center">
                        <Building2 className="h-5 w-5 mr-2" />
                        Informations Bancaires
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="bankName">Nom de la banque</Label>
                        <Input
                          id="bankName"
                          value={formData.bankName}
                          onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="bankCode">Code banque</Label>
                        <Input
                          id="bankCode"
                          value={formData.bankCode}
                          onChange={(e) => setFormData({...formData, bankCode: e.target.value})}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="bankAddress">Adresse de la banque</Label>
                      <Input
                        id="bankAddress"
                        value={formData.bankAddress}
                        onChange={(e) => setFormData({...formData, bankAddress: e.target.value})}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="bankPhone">Téléphone</Label>
                        <Input
                          id="bankPhone"
                          value={formData.bankPhone}
                          onChange={(e) => setFormData({...formData, bankPhone: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="bankEmail">Email banque</Label>
                        <Input
                          id="bankEmail"
                          type="email"
                          value={formData.bankEmail}
                          onChange={(e) => setFormData({...formData, bankEmail: e.target.value})}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="licenseNumber">Numéro de licence</Label>
                      <Input
                        id="licenseNumber"
                        value={formData.licenseNumber}
                        onChange={(e) => setFormData({...formData, licenseNumber: e.target.value})}
                      />
                    </div>
                  </>
                )}

                <div className="flex justify-end space-x-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button type="submit">Créer l'utilisateur</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Table des utilisateurs */}
        <Card>
          <CardHeader>
            <CardTitle>Liste des utilisateurs</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Utilisateur</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Banque</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                        {user.role === "ADMIN" ? (
                          <><Shield className="h-3 w-3 mr-1" />Admin</>
                        ) : (
                          <><Building2 className="h-3 w-3 mr-1" />Opérateur</>
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleStatus(user)}
                      >
                        <Badge variant={user.status === "ACTIVE" ? "default" : "destructive"}>
                          {user.status === "ACTIVE" ? "Actif" : "Inactif"}
                        </Badge>
                      </Button>
                    </TableCell>
                    <TableCell>
                      {user.bankName ? (
                        <div>
                          <div className="font-medium">{user.bankName}</div>
                          <div className="text-sm text-gray-500">{user.bankCode}</div>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.bankPhone || user.bankEmail ? (
                        <div className="space-y-1">
                          {user.bankPhone && (
                            <div className="flex items-center text-sm">
                              <Phone className="h-3 w-3 mr-1" />
                              {user.bankPhone}
                            </div>
                          )}
                          {user.bankEmail && (
                            <div className="flex items-center text-sm">
                              <Mail className="h-3 w-3 mr-1" />
                              {user.bankEmail}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Dialog d'édition */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Modifier l'utilisateur</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Nom complet</Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    disabled
                  />
                </div>
                <div>
                  <Label htmlFor="edit-email">Email</Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    disabled
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="edit-role">Rôle</Label>
                <Select value={formData.role} onValueChange={(value: "ADMIN" | "OPERATOR") => setFormData({...formData, role: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Administrateur</SelectItem>
                    <SelectItem value="OPERATOR">Opérateur</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.role === "OPERATOR" && (
                <>
                  <div className="border-t pt-4">
                    <h3 className="text-lg font-medium mb-4 flex items-center">
                      <Building2 className="h-5 w-5 mr-2" />
                      Informations Bancaires
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-bankName">Nom de la banque</Label>
                      <Input
                        id="edit-bankName"
                        value={formData.bankName}
                        onChange={(e) => setFormData({...formData, bankName: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-bankCode">Code banque</Label>
                      <Input
                        id="edit-bankCode"
                        value={formData.bankCode}
                        onChange={(e) => setFormData({...formData, bankCode: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="edit-bankAddress">Adresse de la banque</Label>
                    <Input
                      id="edit-bankAddress"
                      value={formData.bankAddress}
                      onChange={(e) => setFormData({...formData, bankAddress: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="edit-bankPhone">Téléphone</Label>
                      <Input
                        id="edit-bankPhone"
                        value={formData.bankPhone}
                        onChange={(e) => setFormData({...formData, bankPhone: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-bankEmail">Email banque</Label>
                      <Input
                        id="edit-bankEmail"
                        type="email"
                        value={formData.bankEmail}
                        onChange={(e) => setFormData({...formData, bankEmail: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="edit-licenseNumber">Numéro de licence</Label>
                    <Input
                      id="edit-licenseNumber"
                      value={formData.licenseNumber}
                      onChange={(e) => setFormData({...formData, licenseNumber: e.target.value})}
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit">Mettre à jour</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
    </div>
  );
}