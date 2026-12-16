import { PublishedProducts } from "../../../components/published-products";
import { SheetQuoteBanner } from "../../../components/sheet-quote-banner";
import Link from "next/link";
import { Box, Building2, Car, Dumbbell, Feather, Footprints, Grid2X2, Waves } from "lucide-react";
import { PageHero, CTA, FeatureRow, ShieldCheck, Layers, Settings2, Palette, Ruler } from "../../../components/showcase";
import { EvaSheetCatalogue } from "../../../components/eva-sheet-catalogue";
import { MaterialArt, type ArtVariant } from "../../../components/material-art";

const applications: { title: string; art: ArtVariant; icon: typeof Box }[] = [
  { title:"Footwear", art:"footwear", icon:Footprints },
  { title:"Packaging", art:"packaging", icon:Box },
  { title:"Automotive", art:"car-floor", icon:Car },
  { title:"Sports & Leisure", art:"sports", icon:Dumbbell },
  { title:"Construction", art:"construction", icon:Building2 },
  { title:"General & Industrial Use", art:"colors", icon:Grid2X2 },
];

export default function EVA(){
  return <main className="ev-site ev-eva-reference">
    <PageHero eyebrow="EVA SHEETS" title="Premium EVA Sheets" art="reference-panels"
      description="Lightweight, flexible and durable sheets designed for industrial and commercial applications."
      features={[{icon:Feather,label:"Lightweight"},{icon:Waves,label:"Flexible"},{icon:ShieldCheck,label:"Durable"},{icon:Layers,label:"Multiple Densities"}]}/>
    <EvaSheetCatalogue/>
    <PublishedProducts category="eva-sheets" title="EVA Sheet Catalogue"/>
    <section className="ev-eva-applications"><div className="ev-container">
      <div><div className="ev-minilabel blue">APPLICATIONS</div><h2>Industries & Uses of EVA Sheets</h2>
        <p>Explore EVA sheet applications for cushioning, sealing, insulation and protection.</p></div>
      <div className="ev-eva-use-grid">{applications.map(({title,art,icon:Icon})=>
        <Link key={title} href={"/request-quote?industry="+encodeURIComponent(title)}><MaterialArt variant={art}/><div><Icon size={20}/><b>{title}</b></div></Link>)}</div>
    </div></section>
    <section className="ev-container ev-specstrip ev-eva-specs"><MaterialArt variant="reference-panels"/><div>
      <h2>Key Specifications</h2>
      <FeatureRow items={[{icon:Ruler,title:"Thickness",subtitle:"Confirm by grade"},{icon:Layers,title:"Density",subtitle:"Grade-dependent"},{icon:Settings2,title:"Size",subtitle:"Custom sheets or rolls"},{icon:Palette,title:"Colors",subtitle:"Multiple options"},{icon:Box,title:"Grade",subtitle:"Standard / High / Custom"}]}/>
    </div></section>
    <SheetQuoteBanner title="Need EVA Sheets in Custom Size or Grade?" description="Share your requirements and get a tailored quotation."/>
  </main>;
}
