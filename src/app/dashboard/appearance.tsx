'use client';
import { useState } from 'react';
import { ImagePlus, Save, X } from 'lucide-react';

type Appearance = { name: string; description: string; logo?: string | null; banner?: string | null; tiktok?: string | null; facebook?: string | null; instagram?: string | null };

export function AppearanceEditor({ store, onClose, onSaved }: { store: Appearance & { id: string }; onClose: () => void; onSaved: (value: Appearance) => void }) {
  const [form, setForm] = useState<Appearance>({ ...store });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function upload(field: 'logo' | 'banner', file?: File) {
    if (!file) return;
    const body = new FormData();
    body.set('file', file);
    setBusy(true);
    const response = await fetch('/api/uploads', { method: 'POST', body });
    const result = await response.json();
    setBusy(false);
    if (!response.ok) return setMessage(result.error || 'Téléversement impossible.');
    setForm((current) => ({ ...current, [field]: result.url }));
    setMessage('Image téléversée. Enregistrez pour publier les changements.');
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const response = await fetch(`/api/stores/${store.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const result = await response.json();
    setBusy(false);
    if (!response.ok) return setMessage(result.error || 'Enregistrement impossible.');
    onSaved(result);
    onClose();
  }

  const inputClass = 'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-leaf';
  return <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/50 p-4"><form onSubmit={save} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
    <div className="flex items-start justify-between"><div><p className="text-sm font-bold text-leaf">PERSONNALISATION</p><h2 className="mt-1 text-2xl font-extrabold">Apparence & réseaux</h2><p className="mt-1 text-sm text-slate-500">Présentez votre boutique à vos clients.</p></div><button type="button" onClick={onClose} className="rounded-xl p-2 hover:bg-cream" aria-label="Fermer"><X/></button></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-semibold sm:col-span-2">Description<textarea rows={3} maxLength={500} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className={inputClass}/></label>
      {(['logo','banner'] as const).map(field=><div key={field}><label className="text-sm font-semibold">{field==='logo'?'Logo':'Bannière'} · URL d’image</label><input value={form[field]||''} onChange={e=>setForm({...form,[field]:e.target.value})} placeholder="https://…" className={inputClass}/><label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-leaf"><ImagePlus size={15}/> {busy?'Téléversement…':'Choisir un fichier image'}<input type="file" accept="image/*" className="hidden" disabled={busy} onChange={e=>upload(field,e.target.files?.[0])}/></label></div>)}
      {(['tiktok','facebook','instagram'] as const).map(network=><label key={network} className="text-sm font-semibold">{network[0].toUpperCase()+network.slice(1)}<input value={form[network]||''} onChange={e=>setForm({...form,[network]:e.target.value})} placeholder={network==='tiktok'?'@ma-boutique':'URL ou nom du compte'} className={inputClass}/></label>)}
    </div>
    <p className="mt-4 text-xs leading-5 text-slate-500">Les images sont stockées sur Cloudinary quand les variables Cloudinary sont configurées. Sinon, collez une URL d’image publique.</p>
    {message&&<p className="mt-3 text-sm font-semibold text-leaf">{message}</p>}
    <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} className="button border border-slate-200 bg-white">Annuler</button><button disabled={busy} className="button button-primary"><Save size={16}/>{busy?'Enregistrement…':'Enregistrer'}</button></div>
  </form></div>;
}
