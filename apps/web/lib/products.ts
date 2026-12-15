import { products as previews, type Product } from "./catalog";
export type CatalogProduct=Product & {id?:string;imageUrl?:string;sku?:string;published?:boolean;specifications?:Record<string,unknown>};
type ApiProduct={id:string;slug:string;name:string;description:string;sku?:string;category?:{slug:string;name:string};images?:unknown;specifications?:unknown};
function decode(p:ApiProduct):CatalogProduct {
  const images=Array.isArray(p.images)?p.images:[];
  const first=images.find(x=>typeof x==="string"&&(/^https:\/\//.test(x)||/^\/uploads\//.test(x))) as string|undefined;
  return {id:p.id,slug:p.slug,name:p.name,description:p.description||"",sku:p.sku,
    category:p.category?.slug==="rubber"?"rubber":"eva",color:"blue",
    highlights:["Bulk inquiries","Custom specifications","Technical consultation"],imageUrl:first,
    specifications:typeof p.specifications==="object"&&p.specifications&&!Array.isArray(p.specifications)?p.specifications as Record<string,unknown>:undefined};
}
export async function getProducts():Promise<CatalogProduct[]> {
  const api=process.env.API_INTERNAL_URL||process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000";
  try {
    const response=await fetch(api+"/api/products",{next:{revalidate:30},signal:AbortSignal.timeout(3500)});
    if(!response.ok)throw new Error("Catalogue API unavailable");
    const items:ApiProduct[]=await response.json();
    if(items.length>0)return items.map(decode);
  }catch { /* Before backend deployment, show illustrative catalogue previews. */ }
  return previews.map(p=>({...p,published:false}));
}
export async function findProduct(slug:string){return (await getProducts()).find(p=>p.slug===slug)}
