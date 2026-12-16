"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronRight, Download, Layers, Search } from "lucide-react";
import { MaterialArt, type ArtVariant } from "./material-art";
import { StickySidebar } from "./sticky-sidebar";

const categories: { title: string; description: string; art: ArtVariant; href: string; detailHref?: string }[] = [
  { title: "EVA Sheets", description: "Lightweight, flexible sheets in various densities, thicknesses and colors.", art: "product-stack", href: "/products/eva-sheets" },
  { title: "Rubber Sheets", description: "Wear-resistant rubber sheets for industrial and commercial applications.", art: "rubber", href: "/products/rubber-sheets", detailHref: "/products/industrial-rubber-sheet" },
  { title: "Anti-Skid Rubber Sheets", description: "Textured sheets for industrial and high-traffic surfaces.", art: "texture", href: "/products/anti-skid-rubber" },
  { title: "EVA Co-Polymer Sheets", description: "Explore EVA grades for applications requiring durability and flexibility.", art: "eva-high-density", href: "/request-quote?product=EVA%20Co-Polymer%20Sheets" },
  { title: "Nitrile Rubber Sheets", description: "Request nitrile grades for applications with oil or abrasion exposure.", art: "range-nitrile", href: "/request-quote?product=Nitrile%20Rubber%20Sheets" },
  { title: "Custom Cut Sheets", description: "Specify the sizes, thicknesses, colors and densities you need.", art: "tiles", href: "/products/custom-cut-sheets" },
];

export function ProductRange({ rubberOnly = false }: { rubberOnly?: boolean }) {
  const [query, setQuery] = useState("");
  const available = rubberOnly ? [1,2,4,5].map(i => categories[i]) : categories;
  const matches = available.filter(item => (item.title + " " + item.description).toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="ev-container ev-catalogwrap ev-pad ev-range">
    <StickySidebar label="Product categories">
      <nav className="ev-filterpanel" aria-label="Product categories">
        <div className="ev-filterhead"><Layers size={22} /> Product Categories</div>
        <button type="button" className="active" onClick={() => setQuery("")}><Layers size={17}/>{rubberOnly ? "All Rubber Sheets" : "All Products"}<ChevronRight size={16}/></button>
        {(rubberOnly ? available.slice(1) : [0,1,3,4,2,5].map(index => categories[index])).map(item => <Link key={item.title} href={item.href} className="ev-range-category">
          <Layers size={17}/>{item.title}<ChevronRight size={16}/>
        </Link>)}
      </nav>
      <div className="ev-resourceprompt ev-resource-book"><h3><Download size={28}/> Product Catalogue</h3><p>Request detailed specifications, variants and applications.</p>
        <Link className="ev-button ev-btnblue" href="/contact">Request PDF ↗</Link>
        <img src="/media/resources-book.webp" alt="Illustrative product catalogue booklet" loading="lazy"/>
      </div>
    </StickySidebar>
    <div className="ev-catalogmain">
      <div className="ev-cataloghead"><div><h2>{rubberOnly ? "Rubber Sheet Products" : "Our Products"}</h2><p>{rubberOnly ? "Explore smooth, textured and custom-cut rubber sheet options for industrial use." : "Explore EVA and rubber sheet materials for industrial, commercial and specialized applications."}</p></div>
        <label><Search size={17}/><input aria-label="Search products" placeholder="Search products…" value={query} onChange={event => setQuery(event.target.value)} /></label>
      </div>
      <div className={rubberOnly ? "ev-catalogcards ev-rubber-product-grid" : "ev-catalogcards"}>
        {matches.map(item => <article key={item.title}>
          <Link href={rubberOnly ? item.detailHref ?? item.href : item.href} aria-label={item.title} className="ev-catalogimage"><MaterialArt variant={item.art}/></Link>
          <div><h3>{item.title}</h3><p>{item.description}</p><div className="ev-catalogactions"><Link href={rubberOnly ? item.detailHref ?? item.href : item.href}>
            {item.href.startsWith("/request-quote") ? "Request Details" : "View Details"} <ArrowRight size={14}/>
          </Link></div></div>
        </article>)}
      </div>
      {matches.length === 0 && <p className="ev-emptyproducts">No matching product categories.</p>}
    </div>
  </section>;
}
