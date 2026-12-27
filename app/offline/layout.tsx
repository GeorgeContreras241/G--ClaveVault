import type { Metadata } from 'next';
import { Header } from '@/commons/components/layout/Header';
import { Footer } from '@/commons/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Gestor offline',
  description:
    'Administra tus credenciales sin conexión. Archivo cifrado local en el navegador con ClaveVault.',
  alternates: {
    canonical: '/offline',
  },
};

export default function OfflineLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-1 flex-col">
      <Header className="rounded-none bg-background/85 backdrop-blur-md" />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  );
}
