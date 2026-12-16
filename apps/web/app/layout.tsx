import type { Metadata } from "next";
import "./globals.css";
import "./reference.css";
import {Header,Footer} from "../components/shell";
import EvaAssist from "../components/eva-assist";
export const metadata:Metadata={title:{default:"EVA & Rubber Sheet Solutions | Industrial B2B",template:"%s | EVA Rubber Sheet Solutions"},description:"Explore EVA and rubber sheet industrial material options, applications and bulk quotation requests.",robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><Header/>{children}<Footer/><EvaAssist/></body></html>}