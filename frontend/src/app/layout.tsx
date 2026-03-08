import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Agent Kingdom | Agentic Engineering Workbench',
  description: 'A fantasy-themed UI for orchestrating AI agents in software engineering tasks',
  keywords: ['AI', 'agents', 'engineering', 'automation', 'workbench'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-kingdom-bg">
        {children}
      </body>
    </html>
  );
}
