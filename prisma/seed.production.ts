import { PrismaClient } from '../generated/postgres-client';
import bcrypt from 'bcryptjs';
import { demoProducts, districts } from '../src/lib/demo';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@kilishop.bf';
  const vendorEmail = 'vendeur@kilishop.bf';
  const [adminExisting, vendorExisting] = await Promise.all([
    prisma.user.findUnique({ where: { email: adminEmail } }),
    prisma.user.findUnique({ where: { email: vendorEmail } }),
  ]);

  if (adminExisting && adminExisting.role !== 'SUPER_ADMIN') {
    throw new Error(`${adminEmail} already exists without the SUPER_ADMIN role; refusing to change that account.`);
  }

  const initialAdminPassword = process.env.KILISHOP_SUPER_ADMIN_PASSWORD;
  if (!adminExisting && (!initialAdminPassword || initialAdminPassword.length < 16)) {
    throw new Error('Set KILISHOP_SUPER_ADMIN_PASSWORD to a unique password of at least 16 characters before first production seed.');
  }
  const initialVendorPassword = process.env.KILISHOP_DEMO_VENDOR_PASSWORD;
  if (!vendorExisting && (!initialVendorPassword || initialVendorPassword.length < 16)) {
    throw new Error('Set KILISHOP_DEMO_VENDOR_PASSWORD to a unique password of at least 16 characters before first production seed.');
  }

  const admin = adminExisting ?? await prisma.user.create({
    data: { name: 'Administrateur KiliShop', email: adminEmail, passwordHash: await bcrypt.hash(initialAdminPassword!, 12), role: 'SUPER_ADMIN' },
  });
  const vendor = vendorExisting ?? await prisma.user.create({
    data: { name: 'Aïcha Ouédraogo', email: vendorEmail, phone: '22670123456', passwordHash: await bcrypt.hash(initialVendorPassword!, 12), role: 'VENDOR' },
  });

  const store = await prisma.store.findUnique({ where: { slug: 'faso-style' } });
  if (store && store.ownerId !== vendor.id) throw new Error('The /faso-style slug is already owned by another account; refusing to take it over.');
  const fasoStyle = store ?? await prisma.store.create({
    data: {
      name: 'Faso Style', slug: 'faso-style', description: 'La mode et l’artisanat burkinabè, sélectionnés avec amour à Ouagadougou.',
      phone: '22670123456', ownerId: vendor.id, status: 'ACTIVE', trialEndsAt: new Date(Date.now() + 14 * 86400000),
      tiktok: '@fasostyle', facebook: 'Faso Style',
    },
  });

  for (let index = 0; index < districts.length; index += 1) {
    const name = districts[index];
    await prisma.district.upsert({
      where: { storeId_name: { storeId: fasoStyle.id, name } },
      create: { storeId: fasoStyle.id, name, fee: 800 + index * 100 },
      update: {},
    });
  }

  const products = [];
  for (const product of demoProducts) {
    const existing = await prisma.product.findFirst({ where: { storeId: fasoStyle.id, name: product.name } });
    products.push(existing ?? await prisma.product.create({ data: { ...product, images: '[]', storeId: fasoStyle.id } }));
  }

  const dassasgo = await prisma.store.findUnique({ where: { slug: 'dassasgo-deco' } });
  if (dassasgo && dassasgo.ownerId !== vendor.id) throw new Error('The /dassasgo-deco slug is already owned by another account.');
  const secondStore = dassasgo ?? await prisma.store.create({
    data: { name: 'Dassasgo Déco', slug: 'dassasgo-deco', description: 'Objets de maison et décoration.', phone: '22670123456', ownerId: vendor.id, status: 'TRIAL', trialEndsAt: new Date(Date.now() + 14 * 86400000) },
  });
  for (const name of districts) {
    await prisma.district.upsert({
      where: { storeId_name: { storeId: secondStore.id, name } },
      create: { storeId: secondStore.id, name, fee: 1000 },
      update: {},
    });
  }

  const demoCustomers = ['Awa', 'Mariam', 'Salif', 'Fatou', 'Issa'];
  for (let index = 0; index < 5; index += 1) {
    const number = `KILI-${1000 + index}`;
    if (await prisma.order.findUnique({ where: { number } })) continue;
    const items = products.slice(0, 1 + index % 3);
    const subtotal = items.reduce((total, product) => total + product.price, 0);
    await prisma.order.create({
      data: {
        number, customerName: demoCustomers[index], customerPhone: '22676000000', district: districts[index], deliveryFee: 1000,
        subtotal, total: subtotal + 1000, status: index < 2 ? 'PENDING' : 'DELIVERED', storeId: fasoStyle.id,
        items: { create: items.map(product => ({ productId: product.id, quantity: 1, unitPrice: product.price })) },
      },
    });
  }

  console.log(`Production seed complete. Super-admin: ${admin.email}; vendor: ${vendor.email}. Existing data was preserved.`);
}

main().finally(() => prisma.$disconnect());
