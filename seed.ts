import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding ...')
  const passwordHash = await bcrypt.hash('password123', 10)

  // 1. Create Platform Admin
  const adminEmail = 'admin@platform.com'
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash },
    create: {
      email: adminEmail,
      role: 'PLATFORM_ADMIN',
      passwordHash,
    },
  })
  console.log(`Created admin: ${adminUser.email}`)

  // 2. Create Influencer "Sophie"
  const influencerEmail = 'sophie@tiktok.com'
  const sophieUser = await prisma.user.upsert({
    where: { email: influencerEmail },
    update: { passwordHash },
    create: {
      email: influencerEmail,
      role: 'INFLUENCER_ADMIN',
      passwordHash,
      influencerProfile: {
        create: {
          handle: 'sophie',
          displayName: 'Sophie Glow',
          bio: 'Beauty & Lifestyle Creator ✨',
          feePercentage: 0.15, // 15%
          currency: 'EUR',
          products: {
            create: [
              {
                title: 'Viral Lip Gloss',
                merchant: 'AMAZON',
                affiliateUrl: 'https://amazon.com/dp/B012345678?tag=sophie-21',
                linkCodes: {
                  create: { code: 'gloss' }
                },
                sortOrder: 1
              },
              {
                title: 'Ring Light used in videos',
                merchant: 'BOL',
                affiliateUrl: 'https://bol.com/p/ringlight/12345/?referrer=sophie',
                linkCodes: {
                  create: { code: 'light' }
                },
                sortOrder: 2
              },
              {
                title: 'Gym Shark Leggings',
                merchant: 'OTHER',
                affiliateUrl: 'https://gymshark.com/leggings?aff=sophie',
                linkCodes: {
                  create: { code: 'leggings' }
                },
                sortOrder: 3
              }
            ]
          }
        }
      }
    },
    include: {
      influencerProfile: {
        include: {
          products: true
        }
      }
    }
  })
  console.log(`Created influencer: ${sophieUser.email} with handle @${sophieUser.influencerProfile?.handle}`)

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
