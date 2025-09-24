import { prisma } from '../lib/prisma'
import { createSlug } from '../lib/utils/slug'

async function updateCommuneSlugs() {
  console.log('🔄 Mise à jour des slugs des communes...')

  try {
    // Récupérer toutes les communes sans slug
    const communes = await prisma.commune.findMany({
      where: {
        slug: null
      }
    })

    console.log(`📍 ${communes.length} communes à mettre à jour`)

    // Mettre à jour chaque commune
    for (const commune of communes) {
      const slug = createSlug(commune.name)
      
      await prisma.commune.update({
        where: { id: commune.id },
        data: { slug }
      })
      
      console.log(`✅ ${commune.name} -> ${slug}`)
    }

    console.log('🎉 Mise à jour terminée!')
  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateCommuneSlugs()
