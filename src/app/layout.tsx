import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./number-input-fix.css";
import { ToastProvider } from "@/components/ui/alerts/toastNotification/Toast";
import { AuthProvider } from "@/contexts/AuthContext";
import SideBar from "@/components/navbar/sidebar/SideBar";
import TopBar from "@/components/navbar/topbar/TopBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Frida 2026",
  description: "Dataset anonymization system",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <AuthProvider>
          <ToastProvider>
            <div className="h-screen flex overflow-hidden">
              
              <SideBar />
              
              <div className="flex flex-col flex-1 w-full h-full">
                <TopBar />

                <main className="flex flex-1 overflow-y-auto justify-center">
                  <div className="w-full h-full max-w-7xl px-5">
                    {children}
                  </div>
                </main>
              </div>
            </div>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
