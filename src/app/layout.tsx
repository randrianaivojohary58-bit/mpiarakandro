
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Call Center Manager",
  description:
    "Plateforme de gestion des équipes, prospects, conversations et performances.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
