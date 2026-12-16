import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title:"Biblioteca Digital | Casa São Domingos Sávio", description:"Gestão do acervo, empréstimos e devoluções." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="pt-BR"><body>{children}</body></html>; }
