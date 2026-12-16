"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight, BookOpen, ChevronRight, ClipboardList, Download, FileText,
  Layers, LayoutGrid, Lightbulb, Newspaper, Search, ShieldCheck,
} from "lucide-react";
import { PageHero } from "../../components/showcase";

const categories = [
  { name: "All Resources", icon: LayoutGrid },
  { name: "Product Catalogue", icon: Download, short: ["Product", "Catalogue"] },
  { name: "Technical Data Sheets", icon: ClipboardList, short: ["Technical", "Data Sheets"] },
  { name: "Certifications", icon: ShieldCheck, short: ["Quality &", "Certifications"] },
  { name: "Application Guides", icon: BookOpen, short: ["Application", "Guides"] },
  { name: "Case Studies", icon: Layers },
  { name: "News & Updates", icon: Newspaper, short: ["News &", "Updates"] },
] as const;

const entries = [
  { title: "Product Catalogue", category: "Product Catalogue", image: "catalogue", alt: "Close-up of stacked blue, yellow, red and green EVA sheets", description: "Explore EVA and rubber sheet grades, sizes and applications.", action: "Request Catalogue", icon: FileText },
  { title: "Technical Data Sheet", category: "Technical Data Sheets", image: "technical", alt: "Three stacked graphite rubber sheets with a textured surface", description: "Request grade-specific technical properties and performance data.", action: "Request Data Sheet", icon: FileText },
  { title: "Quality Certifications", category: "Certifications", image: "certifications", alt: "Illustrative blue shield and checkmark on pale document paper", description: "Ask which quality and compliance documents are available for your grade.", action: "Request Documents", icon: ShieldCheck },
  { title: "Application Guide", category: "Application Guides", image: "guide", alt: "Water droplets on a textured black rubber sheet", description: "Find material selection guidance for EVA and rubber sheet applications.", action: "Request Guide", icon: BookOpen },
  { title: "Case Study", category: "Case Studies", image: "case-study", alt: "Blue EVA sheets stacked on a pallet inside an industrial factory", description: "Discuss how sheet materials can meet the needs of different industries.", action: "View Applications", href: "/industries", icon: Layers },
  { title: "News & Updates", category: "News & Updates", image: "news", alt: "Bright blue sheet feeding through an industrial extrusion roller", description: "Contact our team for updates on materials, grades and availability.", action: "Ask for Updates", icon: Newspaper },
] as const;

export default function Resources() {
  const [category, setCategory] = useState<(typeof categories)[number]["name"]>("All Resources");
  const [query, setQuery] = useState("");
  const filtered = entries.filter(item =>
    (category === "All Resources" || item.category === category) &&
    [item.title, item.category, item.description].join(" ").toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <main className="ev-site ev-resources-reference">
      <PageHero eyebrow="RESOURCES" title={<><span className="ev-resource-title-line">Knowledge &amp; Insights</span>{" "}<span className="ev-resource-title-line">for Better Material</span></>} accent="Solutions"
        description="Explore technical documents, product catalogues, industry guides and the latest updates." art="resources-hero" />
      <div className="ev-container ev-resources-shortcuts" aria-label="Featured resource categories">
        {categories.map(item => "short" in item && (
          <button type="button" key={item.name} aria-pressed={category === item.name} onClick={() => setCategory(item.name)}>
            <item.icon size={29} strokeWidth={1.6} />
            <span>{item.short[0]}<br/>{item.short[1]}</span>
          </button>
        ))}
      </div>
      <section className="ev-container ev-resourcegrid ev-pad">
        <aside>
          <nav className="ev-resourcepanel" aria-label="Browse resources">
            <h3><Layers size={22}/> Browse Resources</h3>
            {categories.map(({name,icon:Icon}) => (
              <button type="button" key={name} aria-pressed={name === category} className={name === category ? "active" : ""} onClick={() => setCategory(name)}>
                <Icon size={19}/> <span>{name}</span> <ChevronRight size={16}/>
              </button>
            ))}
          </nav>
          <div className="ev-resourceprompt ev-resource-book">
            <h3><Download size={28}/> Request the Complete Catalogue</h3>
            <p>Get the product range, specifications and applications in one document.</p>
            <Link className="ev-button ev-btnblue" href="/contact">Request PDF <ArrowUpRight size={14}/></Link>
            <img src="/media/resources-book.webp" alt="Illustrative EVA and rubber product catalogue booklet" loading="lazy"/>
          </div>
        </aside>
        <div>
          <div className="ev-resourcetop">
            <div><h2>Resources Library</h2><p>Access product information, technical specifications, guides and industry insights in one place.</p></div>
            <label><Search size={16}/><input aria-label="Search resources" type="search" placeholder="Search resources…" value={query} onChange={event => setQuery(event.target.value)}/></label>
          </div>
          <div className="ev-resourcecards">
            {filtered.map(item => (
              <article key={item.title}>
                <div className="ev-resourceimage">
                  <img className="visual-art" src={`/media/resources-${item.image}.webp`} alt={item.alt} loading="lazy" />
                  <span className="ev-document-badge"><item.icon size={16}/></span>
                </div>
                <div><h3>{item.title}</h3><p>{item.description}</p>
                  <Link href={"href" in item ? item.href : "/contact"}>{item.action} <ArrowUpRight size={14}/></Link>
                </div>
              </article>
            ))}
          </div>
          {!filtered.length && <p role="status">No matching resources.</p>}
        </div>
      </section>
      <section className="ev-container ev-resources-cta">
        <Lightbulb size={45} strokeWidth={1.5}/>
        <div><h2>Need Specific Information?</h2><p>Our team can help with product details, technical support and custom requirements.</p></div>
        <Link href="/request-quote" className="ev-button ev-btnwhite">Request a Quote <ArrowUpRight size={15}/></Link>
        <Link href="/contact" className="ev-button ev-resources-contact">Talk to an Expert <ArrowUpRight size={15}/></Link>
      </section>
    </main>
  );
}
