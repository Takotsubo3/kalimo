import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Les Jardins de Vauban | KALIMO Promotion",
  description:
    "48 logements neufs à Bordeaux : découvrez les lots disponibles et demandez des informations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${playfair.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-stone-50 font-sans text-stone-900 antialiased">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
