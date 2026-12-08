import type { Metadata, Viewport } from 'next';
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { SmoothScroll } from '@/components/SmoothScroll';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-plus-jakarta',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400'],
  style: ['italic'],
  display: 'swap',
  variable: '--font-fraunces',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#080706',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://nusco.my.id'),
  title: 'nusco — From The Heart of Nusantara | Kawasan Legislatif IKN',
  description:
    'nusco (Nusco Coffee & More) di Project DPR 2, Kawasan Legislatif IKN. Espresso harian, Nusco Citrus, Berrycano, Mont Blanc, teh segar, dan comfort kitchen. Buka 09:00–19:00 WITA.',
  keywords: [
    'nusco',
    'nusco coffee',
    'nusco cafe',
    'nusco kafe',
    'nusantara coffee',
    'kopi nusantara',
    'cafe IKN',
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
    title: 'nusco — From The Heart of Nusantara | Kawasan Legislatif IKN',
    description:
      'Daily espresso, bright cold signatures, fresh teas, and warm comfort kitchen at Project DPR 2, Kawasan Legislatif IKN. Open daily 09:00–19:00 WITA.',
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
      'From The Heart of Nusantara · Project DPR 2, Kawasan Legislatif IKN · Open daily 09:00 – 19:00 WITA.',
    images: ['/nusco-logo.png'],
  },
};

const cafeJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CafeOrCoffeeShop',
  name: 'nusco — COFFEE • MORE',
  alternateName: ['Nusco Cafe', 'Nusco Kafe', 'Nusco Coffee', 'Nusantara Coffee', 'Nusco IKN'],
  description:
    'Nusantara specialty coffee & cafe di Project DPR 2, Kawasan Legislatif IKN. Menyajikan espresso harian, Nusco Citrus, Berrycano, Mont Blanc, teh segar, dan comfort snacks.',
  url: 'https://nusco.my.id',
  image: 'https://nusco.my.id/nusco-logo.png',
  priceRange: 'Rp 5.000 - Rp 35.000',
  servesCuisine: ['Coffee', 'Specialty Coffee', 'Tea', 'Indonesian Cafe', 'Snacks'],
  geo: {
    '@type': 'GeoCoordinates',
    latitude: -0.9667,
    longitude: 116.7,
  },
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(cafeJsonLd) }}
        />
      </head>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
