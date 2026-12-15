import Link from "next/link";
import {MaterialArt} from "../../components/material-art";
import {PageHero,CTA,SectionTitle,FeatureRow,Factory,ShieldCheck,Layers,Handshake,Globe2,Settings2,Truck,CheckCircle2,Leaf} from "../../components/showcase";
export default function About(){return <main className="ev-site">
<PageHero eyebrow="ABOUT US" title="Your Trusted Partner in" accent="EVA & Rubber Sheet Solutions" description="Industrial sheet materials and custom solutions tailored to diverse industry requirements." art="manufacturing" features={[{icon:Factory,label:"Material Solutions"},{icon:ShieldCheck,label:"Quality Focus"},{icon:Layers,label:"Wide Applications"},{icon:Handshake,label:"Customer Focused"}]}/>
<section className="ev-container ev-about-main ev-pad"><div className="ev-photo"><MaterialArt variant="factory"/></div><div><div className="ev-minilabel blue">WHO WE ARE</div><h2>A Reliable Partner for EVA & Rubber Sheet Materials</h2><p>Explore EVA and rubber sheet materials for industrial applications, with support for selecting grades, dimensions and finishes.</p><FeatureRow items={[{icon:ShieldCheck,title:"Quality-Driven",subtitle:"Approach"},{icon:Layers,title:"Custom",subtitle:"Solutions"},{icon:Handshake,title:"Long-Term",subtitle:"Partnerships"}]}/></div></section>
<section className="ev-container ev-about-strengths"><div><div className="ev-minilabel blue">OUR CORE STRENGTHS</div><h2>Supporting Buyers at Every Step</h2>{[{icon:Settings2,title:"Material Selection",desc:"Choose appropriate material grades and dimensions."},{icon:ShieldCheck,title:"Technical Requirements",desc:"Share product standards and quality expectations."},{icon:Layers,title:"Customization",desc:"Submit thickness, density, size and color requirements."},{icon:Truck,title:"Bulk Quotations",desc:"Request commercial terms and delivery details."}].map(({icon:Icon,title,desc})=><div className="ev-strength" key={title}><Icon/><div><b>{title}</b><p>{desc}</p></div></div>)}</div><div className="ev-photo"><MaterialArt variant="stack"/></div></section>
<div className="ev-container"><FeatureRow items={[{icon:Factory,title:"Industrial",subtitle:"Sheet Products"},{icon:ShieldCheck,title:"Specification",subtitle:"Based Sourcing"},{icon:Layers,title:"Multiple",subtitle:"Applications"},{icon:Globe2,title:"B2B",subtitle:"Buyer Support"}]}/></div>
<section className="ev-mission"><div className="ev-container ev-missiongrid"><div><h2>Our Mission</h2><p>Help industrial buyers source sheet materials that meet their application, technical and commercial requirements.</p></div><div><h2>Our Vision</h2><p>Make material discovery, product evaluation and B2B quotation processes more accessible and transparent.</p></div></div></section>
<section className="ev-container ev-pad ev-reference-infrastructure">
  <SectionTitle kicker="MATERIAL CAPABILITIES" title="From Sheet Forming to Dispatch" desc="Explore the processes involved in preparing EVA and rubber materials."/>
  <div className="ev-processgrid">
    {([
      ["Sheet Extrusion", "manufacturing"],
      ["Sheet Cutting", "sheets"],
      ["Surface Texturing", "texture"],
      ["Lamination & Bonding", "stack"],
      ["Packing & Dispatch", "packaging"],
    ] as const).map(([title, art]) => (
      <article key={title}>
        <div className="ev-processimg"><MaterialArt variant={art}/></div>
        <h3>{title}</h3>
      </article>
    ))}
  </div>
</section>
<section className="ev-container ev-pad"><div className="ev-minilabel blue">OUR VALUES</div><div className="ev-values">{[{icon:Handshake,title:"Integrity",text:"Clear and reliable communication"},{icon:ShieldCheck,title:"Quality",text:"Specification-focused selection"},{icon:Settings2,title:"Innovation",text:"Application-oriented thinking"},{icon:Leaf,title:"Sustainability",text:"Considered material use"}].map(({icon:Icon,title,text})=><div key={title}><Icon/><strong>{title}</strong><span>{text}</span></div>)}</div></section><CTA title="Partner with a Material Supply Team" desc="Send your requirements for available EVA and rubber sheet options."/></main>}