import { products } from "./catalog";
import { evaSheetCards } from "./sheet-cards";
import { findCategory } from "./product-categories";
import { inquiryApiOrigin } from "./inquiry-api";
import { loadPublishedProducts } from "../components/published-products";
import type { ArtVariant } from "../components/material-art";

export type AssistProduct = {
  slug: string;
  name: string;
  art: ArtVariant;
  image?: string;
  description: string;
  specs: [string,string][];
};

const ignored = new Set(["show","find","need","want","for","from","some","the","and","give","suitable","options","available","product","products","sheet","sheets","material","me","please","chahiye","dikhao","mujhe","hai","ke","liye","में","के","लिए","चाहिए","दिखाओ"]);
const requestedColors = /\b(black|white|blue|red|green|yellow|grey|gray|orange)\b/;
const normalize = (value: string) => value.normalize("NFKC").toLowerCase()
  .replace(/ईवीए|ई वी ए/g,"eva").replace(/रबर/g,"rubber").replace(/फोम/g,"foam")
  .replace(/फुटवियर/g,"footwear").replace(/काला|ब्लैक/g,"black")
  .replace(/(\d)\s*(?:एमएम|मिमी|mm)\b/gu,"$1mm");
const mm = (value: string) => value.match(/\b(\d+(?:\.\d+)?)\s*mm\b/gi)?.map(v=>v.replace(/\s/g,"").toLowerCase()) ?? [];

export async function findAssistProducts(query: string, fallback: boolean) {
  const clean = normalize(query);
  const wantedThickness = mm(clean);
  const color = clean.match(requestedColors)?.[0]?.replace("gray","grey");
  const tokens = [...new Set(clean.match(/[a-z][a-z0-9]+/g) ?? [])]
    .filter(token=>!ignored.has(token)&&!requestedColors.test(token)&&token!=="mm");
  const live = await loadPublishedProducts();
  const catalogue = new Map<string, AssistProduct & { group: string }>();
  for (const item of products) {
    catalogue.set(item.slug,{
      slug:item.slug,name:item.name,description:item.description,group:item.category,
      art:evaSheetCards.find(card=>card.slug===item.slug)?.art ??
        (item.slug==="anti-skid-rubber"?"catalog-anti-skid":item.slug==="custom-cut-sheets"?"catalog-custom-cut":"rubber"),
      specs:[],
    });
  }
  for (const item of live ?? []) {
    if (!/^[a-z0-9-]+$/.test(item.slug)) continue;
    const category = findCategory(item.category?.slug ?? "");
    const specs = Object.entries(item.specifications ?? {})
      .filter(([key,value])=>/thickness|application|colou?r|finish/i.test(key)&&["string","number"].includes(typeof value))
      .map(([key,value]):[string,string]=>[key,String(value).slice(0,120)]);
    const image = item.imageFiles?.[0]?.id;
    catalogue.set(item.slug,{
      slug:item.slug,name:item.name,description:item.description ?? "",group:category?.title ?? "",
      art:category?.art ?? (item.category?.slug.includes("rubber")?"rubber":"product-stack"),specs,
      image:image?inquiryApiOrigin+"/api/products/images/"+encodeURIComponent(image):undefined,
    });
  }
  const scored = [...catalogue.values()].map(item=>{
    const profile = normalize([item.name,item.group,item.description,...item.specs.map(([,value])=>value)].join(" "));
    const terms = new Set(profile.match(/[a-z][a-z0-9]+/g) ?? []);
    const family = tokens.filter(token=>["eva","rubber","foam","nitrile"].includes(token));
    const matchesFamily = !family.length || family.some(token=>terms.has(token));
    const score = matchesFamily ? tokens.filter(token=>terms.has(token)).reduce((sum,token)=>sum+(/(?:eva|rubber|foam)/.test(token)?3:2),0) : 0;
    const thicknesses = item.specs.filter(([key])=>/thickness/i.test(key)).flatMap(([,value])=>/^\d+(?:\.\d+)?$/.test(value.trim()) ? [value.trim()+"mm"] : mm(value));
    const exactThickness = !wantedThickness.length || wantedThickness.every(wanted=>thicknesses.includes(wanted));
    const exactColor = !color || item.specs.some(([key,value])=>/colou?r/i.test(key)&&normalize(value).replace(/\bgray\b/g,"grey").split(/[^a-z]+/).includes(color));
    return {item,score,exact:exactThickness&&exactColor};
  }).filter(row=>row.score>0 || fallback);
  const hasFilters = !!color || wantedThickness.length>0;
  const verified = hasFilters ? scored.filter(row=>row.exact) : scored;
  const candidates = verified.length ? verified : scored;
  return {
    products: candidates.sort((a,b)=>b.score-a.score).slice(0,6).map(({item:{group:_,...item}})=>item),
    unverified:hasFilters&&!verified.length,
  };
}
