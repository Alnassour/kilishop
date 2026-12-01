import { PrismaClient } from '../generated/sqlite-client';
import bcrypt from 'bcryptjs';
import { demoProducts, districts } from '../src/lib/demo';
const prisma = new PrismaClient();
async function main() {
  await prisma.orderItem.deleteMany(); await prisma.order.deleteMany(); await prisma.product.deleteMany(); await prisma.district.deleteMany(); await prisma.store.deleteMany(); await prisma.user.deleteMany();
  const admin = await prisma.user.create({data:{name:'Administrateur KiliShop',email:'admin@kilishop.bf',passwordHash:await bcrypt.hash('Admin1234!',10),role:'SUPER_ADMIN'}});
  const vendor = await prisma.user.create({data:{name:'Aïcha Ouédraogo',email:'vendeur@kilishop.bf',phone:'22670123456',passwordHash:await bcrypt.hash('Demo1234!',10)}});
  const store = await prisma.store.create({data:{name:'Faso Style',slug:'faso-style',description:'La mode et l’artisanat burkinabè, sélectionnés avec amour à Ouagadougou.',phone:'22670123456',ownerId:vendor.id,status:'ACTIVE',trialEndsAt:new Date(Date.now()+14*86400000),tiktok:'@fasostyle',facebook:'Faso Style',districts:{create:districts.map((name,i)=>({name,fee:800+i*100}))},products:{create:demoProducts.map(p=>({...p,images:'[]'}))}}});
  await prisma.store.create({data:{name:'Dassasgo Déco',slug:'dassasgo-deco',description:'Objets de maison et décoration.',phone:'22670123456',ownerId:vendor.id,status:'TRIAL',trialEndsAt:new Date(Date.now()+14*86400000),districts:{create:districts.map(name=>({name,fee:1000}))}}});
  const products = await prisma.product.findMany({where:{storeId:store.id},take:4});
  for (let i=0;i<5;i++) { const items=products.slice(0,1+i%3); const subtotal=items.reduce((n,p)=>n+p.price,0); await prisma.order.create({data:{number:`KILI-${1000+i}`,customerName:['Awa','Mariam','Salif','Fatou','Issa'][i],customerPhone:'22676000000',district:districts[i],deliveryFee:1000,subtotal,total:subtotal+1000,status:i<2?'PENDING':'DELIVERED',storeId:store.id,items:{create:items.map(p=>({productId:p.id,quantity:1,unitPrice:p.price}))}}}); }
  console.log(`Seed completed: ${admin.email}, ${vendor.email}`);
}
main().finally(()=>prisma.$disconnect());
