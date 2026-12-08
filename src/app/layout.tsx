import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CCG · Altas",
  description: "Quadro de pacientes e gerador de documentos de alta do CCG (HU-UFMA / HUMI)",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
