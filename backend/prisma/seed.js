const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('Admin@123456', 10);
  const userPassword = await bcrypt.hash('User@123456', 10);
  const ownerPassword = await bcrypt.hash('Owner@123456', 10);

  // 1. Create ADMIN User
  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator Account', // 28 chars (min 20)
      email: 'admin@roxiler.com',
      password: hashedPassword,
      address: '100 Corporate Headquarter Boulevard, Tech Park',
      role: 'ADMIN'
    }
  });
  console.log('✅ Admin user created:', admin.email);

  // 2. Create STORE_OWNER User
  const storeOwner1 = await prisma.user.create({
    data: {
      name: 'David Owner Williams Taylor', // 27 chars
      email: 'owner@roxiler.com',
      password: ownerPassword,
      address: '45 Commerce Center Drive, Retail District',
      role: 'STORE_OWNER'
    }
  });
  console.log('✅ Store owner created:', storeOwner1.email);

  // 3. Create Additional STORE_OWNER User for second store
  const storeOwner2 = await prisma.user.create({
    data: {
      name: 'Sarah Owner Martinez Davis', // 26 chars
      email: 'owner2@roxiler.com',
      password: ownerPassword,
      address: '88 Market Plaza Avenue, Suite 400',
      role: 'STORE_OWNER'
    }
  });
  console.log('✅ Store owner 2 created:', storeOwner2.email);

  // 4. Create 2 NORMAL USERS
  const user1 = await prisma.user.create({
    data: {
      name: 'Alice Johnston Smith Johnson', // 28 chars
      email: 'user1@roxiler.com',
      password: userPassword,
      address: '12 Residential Parkway, Apt 3B, New York, NY',
      role: 'USER'
    }
  });

  const user2 = await prisma.user.create({
    data: {
      name: 'Robert Harrison Miller Brown', // 28 chars
      email: 'user2@roxiler.com',
      password: userPassword,
      address: '78 Pinecrest Drive, San Francisco, CA',
      role: 'USER'
    }
  });
  console.log('✅ Normal users created:', user1.email, user2.email);

  // 5. Create 2 STORES
  const store1 = await prisma.store.create({
    data: {
      name: 'Tech Emporium Mega Store',
      email: 'tech@emporium.com',
      address: '123 Technology Way, Silicon Valley, CA',
      ownerId: storeOwner1.id
    }
  });

  const store2 = await prisma.store.create({
    data: {
      name: 'Fresh Harvest Organic Market',
      email: 'fresh@harvest.com',
      address: '456 Green Meadow Lane, Springfield, IL',
      ownerId: storeOwner2.id
    }
  });
  console.log('✅ Stores created:', store1.name, store2.name);

  // 6. Create sample RATINGS
  await prisma.rating.createMany({
    data: [
      {
        rating: 5,
        userId: user1.id,
        storeId: store1.id
      },
      {
        rating: 4,
        userId: user1.id,
        storeId: store2.id
      },
      {
        rating: 3,
        userId: user2.id,
        storeId: store1.id
      }
    ]
  });
  console.log('✅ Sample ratings created!');
  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
