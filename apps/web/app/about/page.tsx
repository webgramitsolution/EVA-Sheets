import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Factory, Globe2, Handshake, Layers, Mountain, Settings2, ShieldCheck, Target, Users } from "lucide-react";
import { MaterialArt, type ArtVariant } from "../../components/material-art";
import { FeatureRow, PageHero, SectionTitle } from "../../components/showcase";

const infrastructure: { title: string; art: ArtVariant; href: string }[] = [
  {title:"Sheet Extrusion",art:"manufacturing",href:"/products/eva-sheets"},
  {title:"Sheet Cutting",art:"about-cutting",href:"/products/category/custom-cut-sheets"},
  {title:"Surface Texturing",art:"texture",href:"/products/category/anti-skid-rubber-sheets"},
  {title:"Lamination & Bonding",art:"reference-panels",href:"/manufacturing#sheet-processing"},
  {title:"Packing & Dispatch",art:"about-warehouse",href:"/manufacturing#packaging-dispatch"},
];

const values = [
  {title:"Quality",description:"Material selection guided by your specifications.",icon:ShieldCheck},
  {title:"Reliability",description:"Clear communication on supply and lead times.",icon:Handshake},
  {title:"Innovation",description:"Material and finish options for evolving applications.",icon:Settings2},
  {title:"Partnership",description:"Collaboration from specification through quotation.",icon:Users},
];

export default function About() {
  return <main className="ev-site ev-about-reference">
    <PageHero eyebrow="ABOUT US" title="Your Trusted Partner in EVA & Rubber Sheet" accent="Solutions"
      description="High-quality EVA and rubber sheet solutions for diverse industrial applications in India and beyond."
      art="manufacturing"/>
    <div className="ev-container ev-about-summary"><FeatureRow items={[
      {icon:Factory,title:"Industrial",subtitle:"Material Solutions"},
      {icon:Users,title:"B2B",subtitle:"Buyer Support"},
      {icon:Layers,title:"Multiple",subtitle:"Material Variants"},
      {icon:Globe2,title:"Custom",subtitle:"Supply Requirements"}
    ]}/></div>
    <section className="ev-container ev-about-company ev-pad">
      <div className="ev-about-company-photo"><MaterialArt variant="manufacturing"/>
        <Link href="#about-infrastructure">Explore Manufacturing <ArrowUpRight size={17}/></Link>
      </div>
      <div><div className="ev-minilabel blue">OUR COMPANY</div>
        <h2>Manufacturing Excellence with a Customer-First Approach</h2>
        <p>Explore EVA and rubber sheets for industrial use, with support for selecting suitable grades, dimensions and finishes.</p>
        <ul>{["Sheet materials for industrial applications","Quality and performance requirements","Custom sizes, grades and surface finishes","Supply planning and lead-time support","Technical and quotation assistance"].map(item=>
          <li key={item}><CheckCircle2 size={19}/><span>{item}</span></li>)}</ul>
      </div>
    </section>
    <section className="ev-about-mission"><div className="ev-container">
      <div><div className="ev-minilabel light">OUR VISION & MISSION</div><h2>Driven by Quality.<br/>Focused on Long-Term Value.</h2></div>
      <article><h3><Target size={27}/> Our Vision</h3><p>Build long-term trust in EVA and rubber sheet solutions through quality, innovation and reliable customer support.</p></article>
      <article><h3><Mountain size={27}/> Our Mission</h3><p>Help industrial buyers select durable, cost-effective sheet materials suited to their needs.</p></article>
    </div></section>
    <section className="ev-container ev-pad ev-reference-infrastructure" id="about-infrastructure">
      <SectionTitle kicker="OUR INFRASTRUCTURE" title="Modern Manufacturing Capabilities"
        desc="Explore the processes involved in preparing EVA and rubber sheets, from forming and finishing to packing."/>
      <div className="ev-processgrid">{infrastructure.map(({title,art,href})=><article key={title}>
        <Link href={href} aria-label={title}>
        <div className="ev-processimg"><MaterialArt variant={art}/></div><h3>{title} <ArrowUpRight size={13} aria-hidden="true"/></h3></Link>
      </article>)}</div>
    </section>
    <section className="ev-about-values"><div className="ev-container">
      <div><div className="ev-minilabel blue">OUR CORE VALUES</div><h2>The Principles That Drive Us</h2></div>
      {values.map(({title,description,icon:Icon})=><article key={title}><Icon size={28}/><h3>{title}</h3><p>{description}</p></article>)}
    </div></section>
  </main>;
}
