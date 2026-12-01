import {redirect} from 'next/navigation';import {currentUser} from '@/lib/auth';import {prisma} from '@/lib/prisma';import {AdminPanel} from './ui';
export const dynamic='force-dynamic';
export default async function AdminPage(){const user=await currentUser();if(!user)redirect('/login');if(user.role!=='SUPER_ADMIN')redirect('/dashboard');const stores=await prisma.store.findMany({include:{owner:true,orders:{where:{status:'DELIVERED'}}},orderBy:{createdAt:'desc'}});return <AdminPanel stores={JSON.parse(JSON.stringify(stores.map(s=>({...s,revenue:s.orders.reduce((n,o)=>n+o.total,0)}))))}/>}
