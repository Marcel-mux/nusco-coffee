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
  title: 'nusco — Nusantara Coffee & Cafe | Kawasan Legislatif IKN',
  description:
    'nusco (Nusco Cafe / Nusco Kafe) — Nusantara Coffee & More di Project DPR 2, Kawasan Legislatif IKN. Espresso harian, signature dingin (Nusco Citrus, Berrycano, Mont Blanc), teh segar, dan snack hangat. Buka setiap hari 09:00 – 19:00 WITA.',
  keywords: [
    'nusco',
    'nusco coffee',
    'nusco cafe',
    'nusco kafe',
    'nusantara coffee',
    'kopi nusantara',
    'cafe IKN',
    'kafe IKN',
    'coffee shop IKN',
    'Kawasan Legislatif IKN',
    'Project DPR 2 IKN',
  ],
  alternates: {
    canonical: 'https://nusco.my.id',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'nusco — Nusantara Coffee & Cafe | Kawasan Legislatif IKN',
    description:
      'Nusco Cafe / Nusco Kafe — From The Heart of Nusantara. Daily espresso, cold signatures, tea, and warm comfort kitchen at Project DPR 2, Kawasan Legislatif IKN.',
    url: 'https://nusco.my.id',
    siteName: 'nusco — COFFEE • MORE',
    type: 'website',
    locale: 'id_ID',
    images: [
      {
        url: '/nusco-logo.png',
        alt: 'nusco — Nusantara Coffee & Cafe',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'nusco — Nusantara Coffee & Cafe | IKN',
    description:
      'Nusco Cafe · From The Heart of Nusantara · Project DPR 2, Kawasan Legislatif IKN · Open daily 09:00 – 19:00 WITA.',
    images: ['/nusco-logo.png'],
  },
};

const cafeJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CafeOrCoffeeShop',
  name: 'nusco — COFFEE • MORE',
  alternateName: [
    'Nusco Cafe',
    'Nusco Kafe',
    'Nusco Coffee',
    'Nusantara Coffee',
    'Nusco IKN',
  ],
  description:
    'Nusantara specialty coffee & cafe di Project DPR 2, Kawasan Legislatif IKN. Menyajikan espresso harian, Nusco Citrus, Berrycano, Mont Blanc, teh segar, dan comfort snacks.',
  url: 'https://nusco.my.id',
  image: 'https://nusco.my.id/nusco-logo.png',
  priceRange: 'Rp 5.000 - Rp 35.000',
  servesCuisine: ['Coffee', 'Specialty Coffee', 'Tea', 'Indonesian Cafe', 'Snacks'],
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Project DPR 2, Kawasan Legislatif IKN',
    addressLocality: 'Nusantara',
    addressRegion: 'Kalimantan Timur',
    addressCountry: 'ID',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: '09:00',
      closes: '19:00',
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(cafeJsonLd) }}
        />
      </head>
      <body className="bg-ground font-sans text-primary antialiased selection:bg-accent/25 selection:text-accent">
        <ThemeProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
