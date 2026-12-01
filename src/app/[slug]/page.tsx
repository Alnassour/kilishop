import { prisma } from '@/lib/prisma';
import { demoProducts, districts } from '@/lib/demo';
import { money } from '@/lib/utils';
import { Storefront } from './storefront';
import Link from 'next/link';
import { Clock3 } from 'lucide-react';
export const dynamic = 'force-dynamic';
export default async function StorePage({params}:{params:{slug:string}}) {
  let store:any=null;
  try { store=await prisma.store.findUnique({where:{slug:params.slug},include:{products:{where:{active:true}},districts:true}}); } catch {}
  if (!store && params.slug === 'faso-style') store={id:'demo',name:'Faso Style',slug:'faso-style',description:'La mode et l’artisanat burkinabè, sélectionnés avec amour à Ouagadougou.',phone:'22670123456',status:'ACTIVE',products:demoProducts.map((p,i)=>({...p,id:`demo-${i}`})),districts:districts.map((name,i)=>({name,fee:800+i*100}))};
  if (!store) return <main className="grid min-h-screen place-items-center"><div className="text-center"><h1 className="text-4xl font-extrabold">Boutique introuvable</h1><p className="mt-3 text-slate-500">Vérifiez le lien ou découvrez KiliShop.</p><Link href="/" className="button button-primary mt-6">Retour à l’accueil</Link></div></main>;
  if (store.status==='SUSPENDED') return <main className="grid min-h-screen place-items-center px-6"><div className="surface max-w-md p-10 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-100"><Clock3/></div><h1 className="mt-5 text-3xl font-extrabold">Boutique temporairement fermée</h1><p className="mt-3 text-slate-500">{store.name} sera de retour bientôt. Merci de votre compréhension.</p></div></main>;
  return <Storefront store={{...store,products:store.products.map((p:any)=>({...p,price:Number(p.price)})),districts:store.districts}} />;
}
