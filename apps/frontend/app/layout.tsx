import { getServerSession, getUserRole } from '@/lib/auth-helpers';
import { GoogleAnalytics } from '@next/third-parties/google';
import type { Metadata } from 'next';
import { DM_Sans, Syne } from 'next/font/google';
import type { ReactNode } from 'react';
import { AnalyticsProvider } from './components/analytics-provider';
import { AuthProvider } from './components/auth-context';
import { Nav } from './components/nav';
import { ToastProvider } from './components/toast';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://anvara.io'),
  title: {
    default: 'Anvara — Sponsorship Marketplace for Publishers & Sponsors',
    template: '%s | Anvara',
  },
  description:
    'Anvara connects content publishers with sponsors. Monetize your audience or reach engaged readers through newsletters, podcasts, blogs, and video. Free to start.',
  keywords: [
    'sponsorship marketplace',
    'content monetization',
    'publisher advertising',
    'sponsor content creators',
    'newsletter sponsorship',
    'podcast sponsors',
    'ad slot marketplace',
    'B2B advertising platform',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    title: 'Anvara — Sponsorship Marketplace for Publishers & Sponsors',
    description:
      'Anvara connects content publishers with sponsors. Monetize your audience or reach engaged readers through newsletters, podcasts, blogs, and video. Free to start.',
    url: 'https://anvara.io',
    siteName: 'Anvara',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Anvara — Sponsorship Marketplace connecting publishers and sponsors',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anvara — Sponsorship Marketplace for Publishers & Sponsors',
    description:
      'Anvara connects content publishers with sponsors. Monetize your audience or reach engaged readers. Free to start.',
    images: ['/og-image.jpg'],
    site: '@anvara_io',
  },
  icons: {
    icon: '/favicon.png',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession()
  const user = session?.user || null

  let userRole: string | null = null
  let userSponsorId: string | null = null
  let userPublisherId: string | null = null
  if (session) {
    const { role, publisherId, sponsorId } = await getUserRole(session?.user?.id);

    userRole = role
    userSponsorId = sponsorId || null
    userPublisherId = publisherId || null
  }

  return (
    <html lang="en" className={`${syne.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <head>
      </head>
      <body className="min-h-screen">
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        )}
        <AuthProvider
          initialUser={user}
          initialRole={userRole}
          initialSponsorId={userSponsorId}
          initialPublisherId={userPublisherId}>
          <AnalyticsProvider>
            <ToastProvider>
              <Nav />
              <main className="mx-auto max-w-6xl px-4 py-8 md:px-8">{children}</main>
            </ToastProvider>
          </AnalyticsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
