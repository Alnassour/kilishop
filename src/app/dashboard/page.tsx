import {redirect} from 'next/navigation';import {currentUser} from '@/lib/auth';import {prisma} from '@/lib/prisma';import {Dashboard} from './ui';
export const dynamic='force-dynamic';
export default async function Page(){const user=await currentUser();if(!user)redirect('/login');if(user.role==='SUPER_ADMIN')redirect('/admin');const stores=await prisma.store.findMany({where:{ownerId:user.id},include:{products:true,districts:true,orders:{include:{items:{include:{product:true}}},orderBy:{createdAt:'desc'}}}});return <Dashboard stores={JSON.parse(JSON.stringify(stores))}/>}
