import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";
import ChatWidget from "@/components/ChatWidget";
import WhatsAppWidget from "@/components/WhatsAppWidget";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://matrixproducciones.com"),
  title: "Matrix Producciones | Cine Documental de Impacto Positivo",
  description: "Nos especializamos en cine documental con enfoque en historias positivas y medioambientales.",
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Matrix Producciones",
    title: "Matrix Producciones | Cine Documental de Impacto Positivo",
    description: "Nos especializamos en cine documental con enfoque en historias positivas y medioambientales.",
    url: "https://matrixproducciones.com",
    images: [
      {
        url: "/img/hero-bg.jpg",
        width: 1200,
        height: 630,
        alt: "Matrix Producciones",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Matrix Producciones | Cine Documental de Impacto Positivo",
    description: "Nos especializamos en cine documental con enfoque en historias positivas y medioambientales.",
    images: ["/img/hero-bg.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${outfit.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#030303] text-white selection:bg-[#00ff88]/30 selection:text-[#00ff88]">
        {children}
        <ChatWidget />
        <WhatsAppWidget />
      </body>
    </html>
  );
}
