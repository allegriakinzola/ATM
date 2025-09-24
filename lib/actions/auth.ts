"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Interface pour les données d'inscription
interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: "ADMIN" | "OPERATOR";
  bankName?: string;
  bankCode?: string;
  bankAddress?: string;
  bankPhone?: string;
  bankEmail?: string;
  licenseNumber?: string;
}

// Interface pour la mise à jour d'utilisateur
interface UpdateUserData {
  userId: string;
  status?: "ACTIVE" | "INACTIVE";
  role?: "ADMIN" | "OPERATOR";
  bankName?: string;
  bankCode?: string;
  bankAddress?: string;
  bankPhone?: string;
  bankEmail?: string;
  licenseNumber?: string;
}

// Fonction pour inscrire un nouvel utilisateur
export async function registerUser(data: RegisterData) {
  try {
    console.log("Début de l'inscription pour:", data.email);
    
    const { name, email, password, role, bankName, bankCode, bankAddress, bankPhone, bankEmail, licenseNumber } = data;

    // Validation des données
    if (!name || !email || !password) {
      console.log("Validation échouée: champs manquants");
      return { error: "Tous les champs sont requis" };
    }

    if (password.length < 6) {
      console.log("Validation échouée: mot de passe trop court");
      return { error: "Le mot de passe doit contenir au moins 6 caractères" };
    }

    console.log("Vérification de l'utilisateur existant...");
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      console.log("Utilisateur existe déjà:", email);
      return { error: "Un utilisateur avec cet email existe déjà" };
    }

    console.log("Hachage du mot de passe...");
    // Hacher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12);

    console.log("Création de l'utilisateur...");
    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        status: "ACTIVE"
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true
      }
    });

    console.log("Utilisateur créé avec succès:", user.id);
    revalidatePath("/admin/users");
    return { success: true, user };

  } catch (error) {
    console.error("Erreur détaillée lors de l'inscription:", error);
    return { error: `Erreur interne du serveur: ${error instanceof Error ? error.message : 'Erreur inconnue'}` };
  }
}

// Fonction pour récupérer tous les utilisateurs (admin seulement)
export async function getUsers() {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return { error: "Accès non autorisé" };
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return { success: true, users };

  } catch (error) {
    console.error("Erreur lors de la récupération des utilisateurs:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour mettre à jour un utilisateur (admin seulement)
export async function updateUser(data: UpdateUserData) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return { error: "Accès non autorisé" };
    }

    const { userId, status, role, bankName, bankCode, bankAddress, bankPhone, bankEmail, licenseNumber } = data;

    if (!userId) {
      return { error: "ID utilisateur requis" };
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (role) updateData.role = role;
    
    // Ajouter les informations bancaires si fournies
    if (bankName !== undefined) updateData.bankName = bankName;
    if (bankCode !== undefined) updateData.bankCode = bankCode;
    if (bankAddress !== undefined) updateData.bankAddress = bankAddress;
    if (bankPhone !== undefined) updateData.bankPhone = bankPhone;
    if (bankEmail !== undefined) updateData.bankEmail = bankEmail;
    if (licenseNumber !== undefined) updateData.licenseNumber = licenseNumber;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        updatedAt: true
      }
    });

    revalidatePath("/admin/users");
    return { success: true, user: updatedUser };

  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'utilisateur:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour supprimer un utilisateur (admin seulement)
export async function deleteUser(userId: string) {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return { error: "Accès non autorisé" };
    }

    if (!userId) {
      return { error: "ID utilisateur requis" };
    }

    // Ne pas permettre à un admin de se supprimer lui-même
    if (session.user.id === userId) {
      return { error: "Vous ne pouvez pas supprimer votre propre compte" };
    }

    await prisma.user.delete({
      where: { id: userId }
    });

    revalidatePath("/admin/users");
    return { success: true, message: "Utilisateur supprimé avec succès" };

  } catch (error) {
    console.error("Erreur lors de la suppression de l'utilisateur:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour obtenir les statistiques des utilisateurs
export async function getUserStats() {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return { error: "Accès non autorisé" };
    }

    const [totalUsers, activeUsers, adminUsers, operatorUsers] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({ where: { role: "OPERATOR" } })
    ]);

    return {
      success: true,
      stats: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
        admins: adminUsers,
        operators: operatorUsers
      }
    };

  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    return { error: "Erreur interne du serveur" };
  }
}
