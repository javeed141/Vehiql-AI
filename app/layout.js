
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import Header from "@/components/HeaderServer";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Vehiqle",
  description: "Find your Dream Car",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" className="h-full">
        <head>
          <link rel="icon" href="/logo-white.png" sizes="any" />
        </head>
        <body
          className={`${inter.className} flex flex-col min-h-screen`}
        >
          <Header />
          {/* Main content should grow to push footer down */}
          <main className="flex-1" style={{ marginTop: "90px" }}>
            {children}
          </main>
          {/* <Toaster richColors /> */}
          <footer className="py-12">
            <div className="container mx-auto px-4 text-center text-gray-600">
              {/* <p>Made with 💗 by Javeed</p> */}
            </div>
          </footer>
        </body>
      </html>
    </ClerkProvider>
  );
}
