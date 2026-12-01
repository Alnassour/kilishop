import { createHash } from 'crypto';
import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';

export const runtime = 'nodejs';
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: 'Connexion requise.' }, { status: 401 });

  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !apiKey || !apiSecret) {
    return NextResponse.json({ error: 'Configurez Cloudinary ou utilisez une URL d’image publique.' }, { status: 503 });
  }

  const incoming = await req.formData();
  const file = incoming.get('file');
  if (!(file instanceof File) || !file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'Choisissez un fichier image.' }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: 'La taille maximale est de 4 Mo.' }, { status: 413 });
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = 'kilishop';
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest('hex');
  const form = new FormData();
  form.set('file', file);
  form.set('api_key', apiKey);
  form.set('timestamp', timestamp);
  form.set('folder', folder);
  form.set('signature', signature);

  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, { method: 'POST', body: form });
    const result = await response.json();
    if (!response.ok || typeof result.secure_url !== 'string') {
      return NextResponse.json({ error: 'Le téléversement Cloudinary a échoué.' }, { status: 502 });
    }
    return NextResponse.json({ url: result.secure_url });
  } catch {
    return NextResponse.json({ error: 'Cloudinary est momentanément injoignable.' }, { status: 502 });
  }
}
