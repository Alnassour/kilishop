import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'KiliShop — Vendez simplement sur WhatsApp', description: 'La boutique en ligne pensée pour les vendeurs du Burkina Faso.', manifest: '/manifest.json', appleWebApp: { capable: true, title: 'KiliShop', statusBarStyle: 'default' }, icons: { apple: '/icons/apple-touch-icon.png' } };
export const viewport: Viewport = { themeColor: '#123f32' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="fr"><body>{children}</body></html>; }
