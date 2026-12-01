import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@/lib/auth';

function publicImage(value: unknown) {
  if (value === null || value === '') return null;
  if (typeof value !== 'string' || value.length > 2048) return undefined;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await currentUser();
  if (!user || user.role !== 'VENDOR') return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  const store = await prisma.store.findFirst({ where: { id: params.id, ownerId: user.id } });
  if (!store) return NextResponse.json({ error: 'Boutique introuvable' }, { status: 404 });

  const body = await req.json();
  if (body.district !== undefined) {
    if (!Number.isFinite(Number(body.fee)) || Number(body.fee) < 0) return NextResponse.json({ error: 'Tarif invalide' }, { status: 400 });
    await prisma.district.updateMany({ where: { storeId: store.id, name: String(body.district) }, data: { fee: Number(body.fee) } });
    return NextResponse.json({ ok: true });
  }

  const data: Record<string, string | null> = {};
  for (const field of ['logo', 'banner'] as const) {
    if (body[field] === undefined) continue;
    const url = publicImage(body[field]);
    if (url === undefined) return NextResponse.json({ error: 'Les images doivent être des URL HTTP(S) publiques.' }, { status: 400 });
    data[field] = url;
  }
  for (const field of ['description', 'tiktok', 'facebook', 'instagram'] as const) {
    if (body[field] === undefined) continue;
    const value = String(body[field]).trim();
    data[field] = value ? value.slice(0, field === 'description' ? 500 : 300) : null;
  }
  const updated = await prisma.store.update({ where: { id: store.id }, data });
  return NextResponse.json(updated);
}
