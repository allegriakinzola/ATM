import { prisma } from '../lib/prisma'

async function main() {
  console.log('🌱 Début du seeding...')

  // Données des provinces et communes de la RDC
  const provincesData = [
    {
      name: 'Kinshasa',
      slug: 'kinshasa',
      code: 'KIN01',
      communes: [
        { name: 'Bandalungwa', slug: 'bandalungwa', code: 'KIN01-BAN' },
        { name: 'Barumbu', slug: 'barumbu', code: 'KIN01-BAR' },
        { name: 'Bumbu', slug: 'bumbu', code: 'KIN01-BUM' },
        { name: 'Gombe', slug: 'gombe', code: 'KIN01-GOL' },
        { name: 'Kalamu', slug: 'kalamu', code: 'KIN01-KAL' },
        { name: 'Kasa-Vubu', slug: 'kasa-vubu', code: 'KIN01-KAS' },
        { name: 'Kimbanseke', slug: 'kimbanseke', code: 'KIN01-KIM' },
        { name: 'Kinshasa', slug: 'kinshasa', code: 'KIN01-KIN' },
        { name: 'Kintambo', slug: 'kintambo', code: 'KIN01-KIT' },
        { name: 'Kisenso', slug: 'kisenso', code: 'KIN01-KIS' },
        { name: 'Lemba', slug: 'lemba', code: 'KIN01-LEM' },
        { name: 'Limete', slug: 'limete', code: 'KIN01-LIM' },
        { name: 'Lingwala', slug: 'lingwala', code: 'KIN01-LIN' },
        { name: 'Makala', slug: 'makala', code: 'KIN01-MAK' },
        { name: 'Maluku', slug: 'maluku', code: 'KIN01-MAL' },
        { name: 'Masina', slug: 'masina', code: 'KIN01-MAS' },
        { name: 'Matete', slug: 'matete', code: 'KIN01-MAT' },
        { name: 'Mont-Ngafula', slug: 'mont-ngafula', code: 'KIN01-MON' },
        { name: 'Ndjili', slug: 'ndjili', code: 'KIN01-NDJ' },
        { name: 'Ngaba', slug: 'ngaba', code: 'KIN01-NGA' },
        { name: 'Ngaliema', slug: 'ngaliema', code: 'KIN01-NGL' },
        { name: 'Ngiri-Ngiri', slug: 'ngiri-ngiri', code: 'KIN01-NGI' },
        { name: 'Nsele', slug: 'nsele', code: 'KIN01-NSE' },
        { name: 'Selembao', slug: 'selembao', code: 'KIN01-SEL' }
      ]
    },
    {
      name: 'Équateur',
      slug: 'equateur',
      code: 'EQU01',
      communes: [
        { name: 'Mbandaka', slug: 'mbandaka', code: 'EQU01-MBA' },
        { name: 'Bikoro', slug: 'bikoro', code: 'EQU01-BIK' },
        { name: 'Lukolela', slug: 'lukolela', code: 'EQU01-LUK' },
        { name: 'Makanza', slug: 'makanza', code: 'EQU01-MAK' }
      ]
    },
    {
      name: 'Haut-Katanga',
      slug: 'haut-katanga',
      code: 'HKA01',
      communes: [
        { name: 'Lubumbashi', slug: 'lubumbashi', code: 'HKA01-LUB' },
        { name: 'Kipushi', slug: 'kipushi', code: 'HKA01-KIP' },
        { name: 'Kambove', slug: 'kambove', code: 'HKA01-KAM' },
        { name: 'Likasi', slug: 'likasi', code: 'HKA01-LIK' }
      ]
    }
  ]

  // Créer les provinces et communes
  for (const provinceData of provincesData) {
    console.log(`📍 Création de la province: ${provinceData.name}`)
    
    const province = await prisma.province.upsert({
      where: { code: provinceData.code },
      update: {},
      create: {
        name: provinceData.name,
        slug: provinceData.slug,
        code: provinceData.code,
      },
    })

    console.log(`✅ Province créée: ${province.name} (${province.code})`)

    // Créer les communes pour cette province
    for (const communeData of provinceData.communes) {
      console.log(`  🏘️  Création de la commune: ${communeData.name}`)
      
      const commune = await prisma.commune.upsert({
        where: { code: communeData.code },
        update: {},
        create: {
          name: communeData.name,
          code: communeData.code,
          provinceId: province.id,
        },
      })

      console.log(`  ✅ Commune créée: ${commune.name} (${commune.code})`)
    }
  }

  // Créer un utilisateur admin par défaut si il n'existe pas
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@wapi-atm.com' },
    update: {},
    create: {
      name: 'Administrateur WAPI-ATM',
      email: 'admin@wapi-atm.com',
      password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj.8MBADhxpe', // password: admin123
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  })

  console.log(`👤 Utilisateur admin créé: ${adminUser.email}`)

  // Créer un utilisateur opérateur par défaut
  const operatorUser = await prisma.user.upsert({
    where: { email: 'operator@wapi-atm.com' },
    update: {},
    create: {
      name: 'Opérateur WAPI-ATM',
      email: 'operator@wapi-atm.com',
      password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj.8MBADhxpe', // password: admin123
      role: 'OPERATOR',
      status: 'ACTIVE',
      bankName: 'Banque Centrale du Congo',
      bankCode: 'BCC001',
      bankAddress: '563 Boulevard du 30 Juin, Gombe, Kinshasa',
      bankPhone: '+243 81 234 5678',
      bankEmail: 'contact@bcc.cd',
      licenseNumber: 'LIC-BCC-2024-001',
    },
  })

  console.log(`👤 Utilisateur opérateur créé: ${operatorUser.email}`)

  // Créer quelques ATM d'exemple
  const gombeCommune = await prisma.commune.findFirst({
    where: { code: 'KIN01-GOL' }
  })

  const kalamuCommune = await prisma.commune.findFirst({
    where: { code: 'KIN01-KAL' }
  })

  if (gombeCommune && kalamuCommune) {
    const sampleAtms = [
      {
        name: 'ATM BCME Centre-Ville',
        address: '123 Avenue des Aviateurs, Gombe',
        latitude: -4.3317,
        longitude: 15.3139,
        communeId: gombeCommune.id,
        operatorId: operatorUser.id,
        model: 'NCR SelfServ 84',
        serialNumber: 'NCR-001-2024',
      },
      {
        name: 'ATM BCC Kalamu',
        address: '456 Avenue Lumumba, Kalamu',
        latitude: -4.3500,
        longitude: 15.3000,
        communeId: kalamuCommune.id,
        operatorId: operatorUser.id,
        model: 'Diebold Nixdorf DN Series',
        serialNumber: 'DN-002-2024',
      },
    ]

    for (const atmData of sampleAtms) {
      const atm = await prisma.atm.upsert({
        where: { serialNumber: atmData.serialNumber },
        update: {},
        create: atmData,
      })

      console.log(`🏧 ATM créé: ${atm.name} - ${atm.address}`)
    }
  }

  console.log('🎉 Seeding terminé avec succès!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Erreur lors du seeding:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
