import type { Metadata } from 'next';
import localFont from 'next/font/local';
import '@/app/globals.css';
import './system.css';
import './club.css';
import './workspace.css';
import './theme.css';
import { ThemeProvider } from '@/components/Theme';
import Header from '@/components/Header';

const geist = localFont({ src: './fonts/GeistVF.woff', variable: '--club-sans', weight: '100 900' });
const mono = localFont({ src: './fonts/GeistMonoVF.woff', variable: '--club-mono', weight: '100 900', preload: false });

export const metadata: Metadata = {
  title: 'Chakravyuha — Daily DSA Challenge Platform',
  description: 'Topic-wise problem sheet, attendance tracking, and admin oversight for Chakravyuha club members.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} ${mono.variable}`}>
      <head>
        {/* Resolve the saved palette before any visible content is parsed. */}
        <script dangerouslySetInnerHTML={{ __html:
          "try{if(localStorage.getItem('theme')==='light')document.documentElement.classList.add('light')}catch{}"
        }} />
      </head>
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <a className="skip" href="#content">Skip to content</a>
        <ThemeProvider>
          <Header />
          <main id="content" tabIndex={-1} className="min-w-0 flex-1">
            {children}
          </main>
        </ThemeProvider>
        <footer className="py-6 text-center border-t border-[#8c7030]/15 bg-black/40 text-xs text-zinc-500 font-medium">
          <p>© 2026 Chakravyuha Club. All Rights Reserved. Prepared for Battle.</p>
        </footer>
      </body>
    </html>
  );
}
