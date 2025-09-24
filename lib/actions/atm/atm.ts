"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Interface pour les données d'ATM
interface AtmData {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  communeId: string;
  operatorId?: string;
  model?: string;
  serialNumber?: string;
  installDate?: Date;
}

// Fonction pour récupérer tous les ATM (admin seulement)
export async function getAtms() {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return { error: "Accès non autorisé" };
    }

    const atms = await prisma.atm.findMany({
      include: {
        operator: {
          select: {
            id: true,
            name: true,
            email: true,
            bankName: true,
          }
        },
        commune: {
          select: {
            id: true,
            name: true,
            code: true,
            province: {
              select: {
                name: true,
                code: true,
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return { success: true, atms };

  } catch (error) {
    console.error("Erreur lors de la récupération des ATM:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour récupérer les ATM d'un opérateur spécifique
export async function getOperatorAtms() {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "OPERATOR") {
      return { error: "Accès non autorisé" };
    }

    const atms = await prisma.atm.findMany({
      where: {
        operatorId: session.user.id
      },
      include: {
        commune: {
          select: {
            id: true,
            name: true,
            code: true,
            province: {
              select: {
                name: true,
                code: true,
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return { success: true, atms };

  } catch (error) {
    console.error("Erreur lors de la récupération des ATM de l'opérateur:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour créer un nouvel ATM
export async function createAtm(data: AtmData) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return { error: "Accès non autorisé" };
    }

    console.log("Session user:", session.user); // Debug

    // Validation des données
    if (!data.name || !data.address || !data.latitude || !data.longitude || !data.communeId) {
      return { error: "Tous les champs obligatoires doivent être remplis" };
    }

    // Déterminer l'opérateur
    let operatorId: string;
    if (session.user.role === "OPERATOR") {
      // Un opérateur crée des ATM pour lui-même
      operatorId = session.user.id;
      console.log("Opérateur ID:", operatorId); // Debug
    } else if (session.user.role === "ADMIN") {
      // Un admin peut créer des ATM pour n'importe quel opérateur
      if (!data.operatorId) {
        return { error: "L'ID de l'opérateur est requis pour les administrateurs" };
      }
      operatorId = data.operatorId;
      console.log("Admin créant pour opérateur ID:", operatorId); // Debug
    } else {
      console.log("Rôle non autorisé:", session.user.role); // Debug
      return { error: "Seuls les opérateurs et administrateurs peuvent créer des ATM" };
    }

    // Vérification finale
    if (!operatorId) {
      console.log("OperatorId est undefined après validation"); // Debug
      return { error: "Impossible de déterminer l'opérateur" };
    }

    const atm = await prisma.atm.create({
      data: {
        name: data.name,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        communeId: data.communeId,
        operatorId: operatorId,
        model: data.model,
        serialNumber: data.serialNumber,
        installDate: data.installDate,
      },
      include: {
        operator: {
          select: {
            name: true,
            email: true,
          }
        },
        commune: {
          select: {
            name: true,
            province: {
              select: {
                name: true,
              }
            }
          }
        }
      }
    });

    revalidatePath("/admin");
    revalidatePath("/operateur");
    return { success: true, atm };

  } catch (error) {
    console.error("Erreur lors de la création de l'ATM:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour mettre à jour un ATM
export async function updateAtm(atmId: string, data: Partial<AtmData>) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return { error: "Accès non autorisé" };
    }

    if (!atmId) {
      return { error: "ID de l'ATM requis" };
    }

    // Vérifier les permissions
    const existingAtm = await prisma.atm.findUnique({
      where: { id: atmId }
    });

    if (!existingAtm) {
      return { error: "ATM non trouvé" };
    }

    if (session.user.role === "OPERATOR" && existingAtm.operatorId !== session.user.id) {
      return { error: "Vous ne pouvez modifier que vos propres ATM" };
    }

    const updatedAtm = await prisma.atm.update({
      where: { id: atmId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.address && { address: data.address }),
        ...(data.latitude && { latitude: data.latitude }),
        ...(data.longitude && { longitude: data.longitude }),
        ...(data.communeId && { communeId: data.communeId }),
        ...(data.model && { model: data.model }),
        ...(data.serialNumber && { serialNumber: data.serialNumber }),
        ...(data.installDate && { installDate: data.installDate }),
      },
      include: {
        operator: {
          select: {
            name: true,
            email: true,
          }
        },
        commune: {
          select: {
            name: true,
            province: {
              select: {
                name: true,
              }
            }
          }
        }
      }
    });

    revalidatePath("/admin");
    revalidatePath("/operateur");
    return { success: true, atm: updatedAtm };

  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'ATM:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour supprimer un ATM
export async function deleteAtm(atmId: string) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return { error: "Accès non autorisé" };
    }

    if (!atmId) {
      return { error: "ID de l'ATM requis" };
    }

    // Vérifier les permissions
    const existingAtm = await prisma.atm.findUnique({
      where: { id: atmId }
    });

    if (!existingAtm) {
      return { error: "ATM non trouvé" };
    }

    if (session.user.role === "OPERATOR" && existingAtm.operatorId !== session.user.id) {
      return { error: "Vous ne pouvez supprimer que vos propres ATM" };
    }

    await prisma.atm.delete({
      where: { id: atmId }
    });

    revalidatePath("/admin");
    revalidatePath("/operateur");
    return { success: true, message: "ATM supprimé avec succès" };

  } catch (error) {
    console.error("Erreur lors de la suppression de l'ATM:", error);
    return { error: "Erreur interne du serveur" };
  }
}

// Fonction pour obtenir les statistiques des ATM
export async function getAtmStats() {
  try {
    const session = await auth();
    
    if (!session?.user || session.user.role !== "ADMIN") {
      return { error: "Accès non autorisé" };
    }

    const [totalAtms, activeAtms, maintenanceAtms, outOfOrderAtms] = await Promise.all([
      prisma.atm.count(),
      prisma.atm.count({ where: { status: "ACTIVE" } }),
      prisma.atm.count({ where: { status: "MAINTENANCE" } }),
      prisma.atm.count({ where: { status: "OUT_OF_ORDER" } })
    ]);

    return {
      success: true,
      stats: {
        total: totalAtms,
        active: activeAtms,
        maintenance: maintenanceAtms,
        outOfOrder: outOfOrderAtms,
        inactive: totalAtms - activeAtms - maintenanceAtms - outOfOrderAtms
      }
    };

  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques ATM:", error);
    return { error: "Erreur interne du serveur" };
  }
}
