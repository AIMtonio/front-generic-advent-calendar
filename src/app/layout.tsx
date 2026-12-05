import type { Metadata } from "next";
import { Jost } from "next/font/google";
import "./globals.css";

// Jost: alternativa libre más cercana a Century Gothic (sans geométrica),
// usada como fallback cuando esa fuente no está instalada en el sistema.
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Calendario de Adviento",
  description: "Una sorpresa cada día de diciembre 💕",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${jost.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {/* suppressHydrationWarning: extensiones del navegador (ej. LanguageTool)
          inyectan atributos en <html>/<body> antes de que React hidrate. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
