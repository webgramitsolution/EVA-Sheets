import Link from "next/link";
import { Box, Building2, Car, Dumbbell, Feather, Footprints, Grid2X2, Waves } from "lucide-react";
import { PageHero, FeatureRow, ShieldCheck, Layers, Settings2, Palette, Ruler } from "./showcase";
import { EvaSheetCatalogue } from "./eva-sheet-catalogue";
import { MaterialArt } from "./material-art";
import { SheetQuoteBanner } from "./sheet-quote-banner";
import { loadPublishedProducts } from "./published-products";
import { productCategories } from "../lib/product-categories";
import { evaSheetCards, type SheetCard } from "../lib/sheet-cards";

type Category = (typeof productCategories)[number];

const applications = [
  {title:"Footwear", art:"footwear", icon:Footprints},
  {title:"Packaging", art:"packaging", icon:Box},
  {title:"Automotive", art:"car-floor", icon:Car},
  {title:"Sports & Leisure", art:"sports", icon:Dumbbell},
  {title:"Construction", art:"construction", icon:Building2},
  {title:"General & Industrial Use", art:"colors", icon:Grid2X2},
] as const;

const detailLinks:Record<string,string> = {
  "rubber-sheets":"/products/industrial-rubber-sheet",
  "anti-skid-rubber-sheets":"/products/anti-skid-rubber",
  "custom-cut-sheets":"/products/custom-cut-sheets",
};

function range(text:string|undefined,unit:RegExp):[number,number]|undefined {
  const numeric=text?.trim().replace(unit,"");
  const match=numeric?.match(/^(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?$/);
  if(!match)return;
  const low=Number(match[1]),high=Number(match[2]??match[1]);
  return low<=high?[low,high]:undefined;
}

export async function SheetCategoryPage({category}:{category:Category}) {
  const isEva=category.slug==="eva-sheets";
  const isRubber=category.slug==="rubber-sheets";
  const relatedSlugs=["rubber-sheets","anti-skid-rubber-sheets","nitrile-rubber-sheets","custom-cut-sheets"];
  const related=isRubber?relatedSlugs.map(slug=>productCategories.find(item=>item.slug===slug)!).filter(Boolean):[category];
  const examples:SheetCard[]=isEva?evaSheetCards:related.map(item=>({
    slug:item.slug,title:item.title,art:item.art,description:item.description,colors:[],
    href:isRubber?(item.slug===category.slug?detailLinks[item.slug]:item.href):(detailLinks[item.slug]||""),
  }));
  const published=await loadPublishedProducts(category.slug);
  const api=process.env.NEXT_PUBLIC_API_URL||"https://api-evasheet.webgramitsolution.com";
  const cards:SheetCard[]=(published||[]).map(product=>{
    const specs=Object.entries(product.specifications||{}).filter((pair):pair is [string,string|number]=>["string","number"].includes(typeof pair[1]))
      .map(([key,value]):[string,string]=>[key,String(value)]);
    const spec=(key:string)=>specs.find(([label])=>label.trim().toLowerCase().startsWith(key))?.[1];
    const image=product.imageFiles?.[0];
    return {
      slug:product.slug,title:product.name,description:product.description,art:category.art,price:product.price,
      photo:image?api+"/api/products/images/"+image.id:undefined,specs,
      colors:(spec("color")||spec("colour")||"").split(/[,/]/).map(color=>color.trim()).filter(Boolean),
      thickness:range(spec("thickness"),/\s*mm$/i),density:range(spec("density"),/\s*kg\s*\/\s*m[³3]$/i),
    };
  });
  const publishedSlugs=new Set(cards.map(product=>product.slug));
  const items=isEva||isRubber?[...examples.filter(item=>!publishedSlugs.has(item.slug)),...cards]:cards.length?cards:examples;
  const art=isEva?"reference-panels":category.art;
  const applicationCards=isEva?applications:applications.filter(item=>item.title!=="Footwear"&&item.title!=="Packaging");
  return <main className="ev-site ev-eva-reference">
    <PageHero eyebrow={category.title.toUpperCase()} title={isEva?"Premium EVA Sheets":isRubber?"Industrial Rubber Sheets":category.title} art={art}
      description={isEva?"Lightweight, flexible and durable sheets designed for industrial and commercial applications.":category.description}
      features={isEva?[{icon:Feather,label:"Lightweight"},{icon:Waves,label:"Flexible"},{icon:ShieldCheck,label:"Durable"},{icon:Layers,label:"Multiple Densities"}]:
        [{icon:Layers,label:"Material Options"},{icon:Settings2,label:"Custom Specifications"},{icon:Ruler,label:"Multiple Sizes"},{icon:Palette,label:"Finish Options"}]}/>
    <EvaSheetCatalogue items={items} title={isEva?"EVA Sheet Products":isRubber?"Rubber Sheet Products":category.title+" Products"} category={category.title} unavailable={!published} fourAcross={isRubber}/>
    <section className="ev-eva-applications"><div className="ev-container">
      <div><div className="ev-minilabel blue">APPLICATIONS</div><h2>Industries & Uses of {category.title}</h2>
        <p>{isEva?"Explore EVA sheet applications for cushioning, sealing, insulation and protection.":"Share your application to confirm the appropriate material grade and finish."}</p></div>
      <div className="ev-eva-use-grid">{applicationCards.map(({title,art,icon:Icon})=>
        <Link key={title} href={"/request-quote?"+new URLSearchParams({industry:title,product:category.title})}><MaterialArt variant={art}/><div><Icon size={20}/><b>{title}</b></div></Link>)}</div>
    </div></section>
    <section className="ev-container ev-specstrip ev-eva-specs"><MaterialArt variant={art}/><div>
      <h2>Key Specifications</h2>
      <FeatureRow items={[{icon:Ruler,title:"Thickness",subtitle:"Confirm by grade"},{icon:Layers,title:isEva?"Density":"Material Grade",subtitle:"Grade-dependent"},{icon:Settings2,title:"Size",subtitle:"Custom sheets or rolls"},{icon:Palette,title:isEva?"Colors":"Surface Finish",subtitle:"Multiple options"},{icon:Box,title:"Grade",subtitle:isEva?"Standard / High / Custom":"Confirm by application"}]}/>
    </div></section>
    <SheetQuoteBanner title={"Need "+category.title+" in Custom Size or Grade?"} description="Share your requirements and get a tailored quotation." product={category.title}/>
  </main>;
}
