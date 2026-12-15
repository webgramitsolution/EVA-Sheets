import type { Metadata } from "next";
import "./globals.css";
import { Header, Footer } from "../components/shell";
export const metadata: Metadata = { title: "EVA & Rubber Sheet Solutions | Industrial Materials", description: "Explore EVA and rubber sheet materials, product specifications and bulk RFQ options." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><Header/>{children}<Footer/></body></html>; }
