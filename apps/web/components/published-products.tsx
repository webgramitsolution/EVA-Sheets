import { ProductCatalogue, type ViewProduct } from "./product-catalogue";
import { findCategory } from "../lib/product-categories";

type PublishedProduct = Omit<ViewProduct, "category"> & { category?: {slug:string} | null };

export async function PublishedProducts({ category, title, showEmpty = false }: {category?:string;title?:string;showEmpty?:boolean}) {
  const base = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "https://api-evasheet.webgramitsolution.com";
  const query = category ? "?category=" + encodeURIComponent(category) : "";
  let products: PublishedProduct[];
  try {
    const response = await fetch(base + "/api/products" + query, {cache:"no-store",signal:AbortSignal.timeout(6000)});
    if (!response.ok) throw new Error("Catalogue unavailable");
    products = await response.json();
  } catch {
    return showEmpty ? <p className="ev-container ev-pad">The product catalogue is temporarily unavailable. Please try again shortly.</p> : null;
  }

  const items: ViewProduct[] = products
    .filter(product => !category || product.category?.slug === category)
    .map(product => {
      const slug = product.category?.slug || "";
      return {
        ...product,
        category: slug.includes("rubber") ? "rubber" : "eva",
        art: findCategory(slug)?.art,
      };
    });
  return items.length || showEmpty ? <ProductCatalogue items={items} title={title} categorySlug={category}/> : null;
}
