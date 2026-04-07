import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BacForce ⚡ - Révision Terminale",
  description: "Révise le Bac Terminale avec des questions générées par IA",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
