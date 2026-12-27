import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Navbar } from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'SINVERSE DOOMSDAY | THE WORLD ENDS. THE SINVERSE BEGINS.',
  description:
    'Official portal for SINVERSE DOOMSDAY — Hackathon, Esports, Comic-Con, Cosplay, Singing & Dancing.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} dark`}>
      <body className="min-h-screen bg-[#050a08] text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <footer className="border-t border-emerald-500/15 bg-[#030706] py-10 text-center text-xs text-zinc-500">
            <p className="font-bold tracking-[0.25em] text-emerald-400">
              THE WORLD ENDS. THE SINVERSE BEGINS.
            </p>
            <p className="mt-2">
              SINVERSE DOOMSDAY • Powered by MongoDB Atlas, Express & Next.js
            </p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
