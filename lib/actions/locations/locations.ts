"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { Province, Commune } from "@prisma/client";
import { createSlug } from "@/lib/utils/slug";

// Types pour les provinces et communes
export interface Province {
  id: string;
  name: string;
  code: string;
  createdAt: Date;
  updatedAt: Date;
  communes: Commune[];
}

export interface Commune {
  id: string;
  name: string;
  code: string;
  provinceId: string;
  createdAt: Date;
  updatedAt: Date;
  province?: Province;
}

// Actions pour les provinces
export async function getProvinces(): Promise<Province[]> {
  try {
    const provinces = await prisma.province.findMany({
      include: {
        communes: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
    return provinces;
  } catch (error) {
    console.error("Erreur lors de la récupération des provinces:", error);
    throw new Error("Impossible de récupérer les provinces");
  }
}

export async function getProvinceById(id: string): Promise<Province | null> {
  try {
    const province = await prisma.province.findUnique({
      where: { id },
      include: {
        communes: true,
      },
    });
    return province;
  } catch (error) {
    console.error("Erreur lors de la récupération de la province:", error);
    throw new Error("Impossible de récupérer la province");
  }
}

export async function getProvinceBySlug(slug: string) {
  try {
    console.log('🔍 Recherche de la province avec slug:', slug);
    
    // Recherche directe par slug
    const province = await prisma.province.findUnique({
      where: { slug: slug },
      include: { communes: true }
    });

    if (province) {
      console.log('✅ Province trouvée:', province.name);
      return province;
    }

    console.log('❌ Aucune province trouvée pour le slug:', slug);
    return null;
  } catch (error) {
    console.error('❌ Erreur lors de la recherche de province:', error);
    return null;
  }
}

export async function createProvince(data: {
  name: string;
  code: string;
}): Promise<Province> {
  try {
    const province = await prisma.province.create({
      data: {
        ...data,
        slug: createSlug(data.name),
      },
      include: {
        communes: true,
      },
    });
    revalidatePath('/admin/parametre');
    return province;
  } catch (error) {
    console.error("Erreur lors de la création de la province:", error);
    throw new Error("Impossible de créer la province");
  }
}

export async function updateProvince(
  id: string,
  data: {
    name?: string;
    code?: string;
  }
): Promise<Province> {
  try {
    const province = await prisma.province.update({
      where: { id },
      data,
      include: {
        communes: true,
      },
    });
    revalidatePath('/admin/parametre');
    return province;
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la province:", error);
    throw new Error("Impossible de mettre à jour la province");
  }
}

export async function deleteProvince(id: string): Promise<void> {
  try {
    await prisma.province.delete({
      where: { id },
    });
    revalidatePath('/admin/parametre');
  } catch (error) {
    console.error("Erreur lors de la suppression de la province:", error);
    throw new Error("Impossible de supprimer la province");
  }
}

// Actions pour les communes
export async function getCommunes(): Promise<Commune[]> {
  try {
    const communes = await prisma.commune.findMany({
      include: {
        province: true,
      },
      orderBy: [
        { province: { name: 'asc' } },
        { name: 'asc' },
      ],
    });
    return communes;
  } catch (error) {
    console.error("Erreur lors de la récupération des communes:", error);
    throw new Error("Impossible de récupérer les communes");
  }
}

export async function getCommunesByProvince(provinceId: string): Promise<Commune[]> {
  try {
    const communes = await prisma.commune.findMany({
      where: { provinceId },
      include: {
        province: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
    return communes;
  } catch (error) {
    console.error("Erreur lors de la récupération des communes:", error);
    throw new Error("Impossible de récupérer les communes");
  }
}

export async function createCommune(data: {
  name: string;
  code: string;
  provinceId: string;
}): Promise<Commune> {
  try {
    const commune = await prisma.commune.create({
      data: {
        ...data,
        slug: createSlug(data.name),
      },
      include: {
        province: true,
      },
    });
    revalidatePath('/admin/parametre');
    return commune;
  } catch (error) {
    console.error("Erreur lors de la création de la commune:", error);
    throw new Error("Impossible de créer la commune");
  }
}

export async function updateCommune(
  id: string,
  data: {
    name?: string;
    code?: string;
    provinceId?: string;
  }
): Promise<Commune> {
  try {
    const updateData: any = { ...data };
    
    // Si le nom change, mettre à jour aussi le slug
    if (data.name) {
      updateData.slug = createSlug(data.name);
    }
    
    const commune = await prisma.commune.update({
      where: { id },
      data: updateData,
      include: {
        province: true,
      },
    });
    revalidatePath('/admin/parametre');
    return commune;
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la commune:", error);
    throw new Error("Impossible de mettre à jour la commune");
  }
}

export async function deleteCommune(id: string): Promise<void> {
  try {
    await prisma.commune.delete({
      where: { id },
    });
    revalidatePath('/admin/parametre');
  } catch (error) {
    console.error("Erreur lors de la suppression de la commune:", error);
    throw new Error("Impossible de supprimer la commune");
  }
}

// Statistiques
export async function getLocationStats() {
  try {
    const [provincesCount, communesCount] = await Promise.all([
      prisma.province.count(),
      prisma.commune.count(),
    ]);

    return {
      provinces: provincesCount,
      communes: communesCount,
    };
  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    throw new Error("Impossible de récupérer les statistiques");
  }
}
