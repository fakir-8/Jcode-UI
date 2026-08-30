import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'jcode — High-Performance Agent Control Panel',
  description: 'Ultra-lightweight agent harness control UI and real-time swarm telemetry viewer.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <body className="h-full bg-slate-950 text-slate-100 antialiased overflow-hidden selection:bg-cyan-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
