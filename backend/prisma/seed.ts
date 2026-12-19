import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { seedProducts } from './seed-products';

const prisma = new PrismaClient();

/** Shop navigation: top-level groups and their subcategories (design/screens mega menu). */
const CATEGORY_TREE: {
  name: string;
  slug: string;
  children: { name: string; slug: string }[];
}[] = [
  {
    name: 'Topwear',
    slug: 'topwear',
    children: [
      { name: 'T-Shirts', slug: 't-shirts' },
      { name: 'Shirts', slug: 'shirts' },
      { name: 'Hoodies', slug: 'hoodies' },
      { name: 'Jackets', slug: 'jackets' },
    ],
  },
  {
    name: 'Bottomwear',
    slug: 'bottomwear',
    children: [
      { name: 'Trousers', slug: 'trousers' },
      { name: 'Jeans', slug: 'jeans' },
      { name: 'Shorts', slug: 'shorts' },
      { name: 'Skirts', slug: 'skirts' },
    ],
  },
  {
    name: 'Footwear',
    slug: 'footwear',
    children: [
      { name: 'Sneakers', slug: 'sneakers' },
      { name: 'Boots', slug: 'boots' },
      { name: 'Loafers', slug: 'loafers' },
    ],
  },
];

/** Upsert by slug so existing categories keep their IDs (and their products). */
async function seedCategories() {
  for (const [g, group] of CATEGORY_TREE.entries()) {
    const parent = await prisma.category.upsert({
      where: { slug: group.slug },
      update: { name: group.name, parentId: null, position: g },
      create: { name: group.name, slug: group.slug, position: g },
    });
    for (const [c, child] of group.children.entries()) {
      await prisma.category.upsert({
        where: { slug: child.slug },
        update: { parentId: parent.id, position: c },
        create: {
          name: child.name,
          slug: child.slug,
          parentId: parent.id,
          position: c,
        },
      });
    }
  }
  console.log('Category tree created/updated');
}

async function main() {
  console.log('Starting seed...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@urbanvogue.com' },
    update: {},
    create: {
      email: 'admin@urbanvogue.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log('Admin user created/updated:', admin.email);

  // Create test user
  const testUserPassword = await bcrypt.hash('Test123!', 10);

  const testUser = await prisma.user.upsert({
    where: { email: 'test@urbanvogue.com' },
    update: {},
    create: {
      email: 'test@urbanvogue.com',
      password: testUserPassword,
      name: 'Test User',
      role: 'USER',
      isActive: true,
    },
  });

  console.log('Test user created/updated:', testUser.email);

  await seedCategories();
  await seedProducts(prisma);

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
