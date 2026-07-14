import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import './number-input-fix.css';
import { TooltipProvider } from '@/components/ui/shadcn/tooltip';
import { ToastProvider } from '@/components/ui/alerts/toastNotification/Toast';
import { AuthProvider } from '@/contexts/AuthContext';
import { StoredCookies } from '@/models/auth/StoredCookies';
import SideBar from '@/components/navbar/sidebar/SideBar';
import TopBar from '@/components/navbar/topbar/TopBar';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Frida 2026',
  description: 'Dataset anonymization system',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const store = await cookies();
  const initialAuthenticated = !!store.get(StoredCookies.access_token)?.value;

  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans h-screen overflow-hidden`}
      >
        <AuthProvider initialAuthenticated={initialAuthenticated}>
          <TooltipProvider>
            <ToastProvider>
              <div className="h-screen flex overflow-hidden">
                <SideBar />

                <div className="flex flex-col flex-1 w-full h-full">
                  <TopBar />

                  <main className="flex flex-col items-center flex-1 overflow-y-auto ">
                    <div className="w-full min-h-full max-w-7xl px-5 pb-5 shrink-0">
                      {children}
                    </div>
                  </main>
                </div>
              </div>
            </ToastProvider>
          </TooltipProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
