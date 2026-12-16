import { PublishedProducts } from "../../../components/published-products";
import Link from "next/link";
import { Building2, Car, Cog, Dumbbell } from "lucide-react";
import { PageHero, FeatureRow, ShieldCheck, Layers, Settings2, Palette, Ruler } from "../../../components/showcase";
import { SheetQuoteBanner } from "../../../components/sheet-quote-banner";
import { ProductRange } from "../../../components/product-range";
import { MaterialArt } from "../../../components/material-art";

const applications = [
  {title:"Automotive",art:"car-floor",icon:Car},
  {title:"Construction",art:"construction",icon:Building2},
  {title:"Industrial",art:"manufacturing",icon:Cog},
  {title:"Sports & Fitness",art:"gym-floor",icon:Dumbbell},
] as const;

export default function Rubber() {
  return <main className="ev-site ev-eva-reference ev-rubber-reference">
    <PageHero eyebrow="RUBBER SHEETS" title="Industrial Rubber Sheets" art="rubber"
      description="Durable rubber sheet materials for industrial applications, with smooth, textured and custom-cut options."
      features={[{icon:ShieldCheck,label:"Industrial Grade"},{icon:Layers,label:"Surface Options"},{icon:Settings2,label:"Custom Sizes"},{icon:Palette,label:"Multiple Grades"}]}/>
    <ProductRange rubberOnly/>
    <PublishedProducts category="rubber-sheets" title="Rubber Sheet Catalogue"/>
    <section className="ev-eva-applications"><div className="ev-container">
      <div><div className="ev-minilabel blue">APPLICATIONS</div><h2>Industries & Uses of Rubber Sheets</h2><p>Explore sealing, flooring, vibration control and protective applications.</p></div>
      <div className="ev-eva-use-grid ev-rubber-uses">{applications.map(({title,art,icon:Icon})=>
        <Link href={"/request-quote?industry="+encodeURIComponent(title)} key={title}><MaterialArt variant={art}/><div><Icon size={20}/><b>{title}</b></div></Link>)}</div>
    </div></section>
    <section className="ev-container ev-specstrip"><MaterialArt variant="rubber"/><div><h2>Key Specifications</h2>
      <FeatureRow items={[{icon:Ruler,title:"Thickness",subtitle:"Confirm by grade"},{icon:Layers,title:"Material Grade",subtitle:"As required"},{icon:Settings2,title:"Dimensions",subtitle:"Custom sizes"},{icon:Palette,title:"Finish",subtitle:"Smooth / textured"}]}/>
    </div></section>
    <SheetQuoteBanner title="Need Rubber Sheets in Custom Size or Grade?" description="Share your material grade, thickness and application for a tailored quotation."/>
  </main>;
}
