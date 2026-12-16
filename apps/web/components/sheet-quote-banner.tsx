import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SheetQuoteBanner({ title, description, large = false, product }: { title: string; description: string; large?: boolean; product?: string }) {
  return <section className={`ev-container ev-sheet-quote-banner${large ? " ev-sheet-quote-large" : ""}`}>
    <div>{large&&<div className="ev-minilabel light">NEED A CUSTOM SOLUTION?</div>}<h2>{title}</h2><p>{description}</p></div>
    <div className="ev-sheet-quote-actions">
      <Link href={product?"/request-quote?product="+encodeURIComponent(product):"/request-quote"} className="ev-button ev-btnwhite">Request a Quote <ArrowUpRight size={15}/></Link>
      <Link href="/contact" className="ev-button ev-resources-contact">Talk to an Expert <ArrowUpRight size={15}/></Link>
    </div>
  </section>;
}
