import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { SmoothScroll } from '@/components/SmoothScroll';
import { ThemeProvider } from '@/components/ThemeProvider';
import './globals.css';

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://nusco.my.id'),
  title: 'nusco — COFFEE • MORE | Kawasan Legislatif IKN',
  description:
    'From The Heart of Nusantara. Daily espresso, cold signatures, tea, and warm comfort snacks at Project DPR 2, Kawasan Legislatif IKN. Open daily 09:00 – 19:00 WITA.',
  openGraph: {
    title: 'nusco — COFFEE • MORE',
    description:
      'From The Heart of Nusantara. Daily espresso, cold signatures, tea, and warm comfort kitchen at Project DPR 2, Kawasan Legislatif IKN.',
    type: 'website',
    locale: 'id_ID',
    images: [
      {
        url: '/nusco-logo.png',
        alt: 'nusco — COFFEE • MORE',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'nusco — COFFEE • MORE',
    description:
      'From The Heart of Nusantara · Project DPR 2, Kawasan Legislatif IKN · Open daily 09:00 – 19:00 WITA.',
    images: ['/nusco-logo.png'],
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('nusco-theme');
    if (saved === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${sans.variable} ${mono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-ground font-sans text-primary antialiased selection:bg-accent/25 selection:text-accent">
        <ThemeProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
