import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  variable: "--font-kalimo-display",
  subsets: ["latin"],
});

const sans = Source_Sans_3({
  variable: "--font-kalimo-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Les Jardins de Vauban — KALIMO",
  description:
    "Découvrez Les Jardins de Vauban, 48 logements neufs à Bordeaux, et déposez votre demande auprès de KALIMO Promotion.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${display.variable} ${sans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
