import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Pan Express de la 13",
  description:
    "Sistema interno empresarial para control de ventas, producción, inventario, recaudos y operación.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
