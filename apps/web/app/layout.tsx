import type { Metadata } from 'next';
import { AppProviders } from '../components/app-providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'GenX — Your next social orbit',
  description: 'A new social space for the generation in motion.',
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal?: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          {children}
          {modal}
        </AppProviders>
      </body>
    </html>
  );
}
