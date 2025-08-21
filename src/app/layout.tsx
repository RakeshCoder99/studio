import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Quizmify',
  description: 'A Modern Interactive Quiz Web App',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          'font-sans antialiased bg-gradient-to-br from-violet-900 via-blue-900 to-purple-900 animated-gradient',
          inter.variable
        )}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
