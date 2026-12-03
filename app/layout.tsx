import type { Metadata } from 'next';
import { Vazirmatn, Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProviders } from '@/components/providers/app-providers';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const appUrl = process.env.APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'طلایابان | راه‌اندازی سریع کسب‌وکار اینترنتی و پلتفرم آموزش آنلاین',
    template: '%s | طلایابان — Talayaban',
  },
  description:
    'پلتفرم جامع طلایابان برای راه‌اندازی سریع فروشگاه اینترنتی، ورود حرفه‌ای کسب‌وکارهای سنتی به فضای آنلاین و آموزش‌های دیجیتال.',
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    alternateLocale: ['en_US'],
    siteName: 'طلایابان | Talayaban',
    title: 'طلایابان | راه‌اندازی سریع کسب‌وکار اینترنتی',
    description:
      'از ایده تا راه‌اندازی فروشگاه آنلاین؛ مسیر شروع کسب‌وکار دیجیتال را ساده‌تر، سریع‌تر و حرفه‌ای‌تر طی کن.',
    url: appUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'طلایابان | راه‌اندازی سریع کسب‌وکار اینترنتی',
    description:
      'پلتفرم تخصصی راه‌اندازی فروشگاه آنلاین، پکیج شروع کسب‌وکار اینترنتی و زیرساخت آموزش دیجیتال.',
  },
  alternates: {
    canonical: appUrl,
  },
};

const initThemeAndLangScript = `
(function() {
  try {
    var lang = localStorage.getItem('talayaban_lang');
    if (lang !== 'en' && lang !== 'fa') lang = 'fa';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';

    var theme = localStorage.getItem('talayaban_theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = theme === 'dark' || ((theme === null || theme === 'system') && prefersDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initThemeAndLangScript }} />
      </head>
      <body suppressHydrationWarning className="min-h-screen antialiased selection:bg-violet-500/20 selection:text-violet-900 dark:selection:text-violet-100">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
