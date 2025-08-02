
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { ProgressProvider } from "@/components/providers/progress-provider";
import { Header } from "@/components/layout/Header";
import { Toaster } from "@/components/ui/toaster";
import { Chatbot } from "@/components/layout/Chatbot";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Soumyak's Code Golf",
  description: "A fun code golfing game with AI evaluation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ProgressProvider>
            <div className="flex flex-col min-h-screen">
              <Header />
              <main className="flex-grow container mx-auto px-4 py-8">
                {children}
              </main>
              <footer className="py-4 text-center text-sm text-muted-foreground">
                © {new Date().getFullYear()} Soumyak's Code Golf. All rights reserved.
              </footer>
            </div>
            <Chatbot />
            <Toaster />
          </ProgressProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
