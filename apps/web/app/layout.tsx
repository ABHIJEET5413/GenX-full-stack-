import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'GenX — Your next social orbit', description: 'A new social space for the generation in motion.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
