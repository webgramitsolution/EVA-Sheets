import { products as catalogueProducts } from "../lib/catalog";
import { evaSheetCards } from "../lib/sheet-cards";
import { ProductCatalogue, type ViewProduct } from "./product-catalogue";
import { findCategory } from "../lib/product-categories";

export type PublishedProduct = Omit<ViewProduct, "category"> & { category?: {slug:string} | null; specifications?:Record<string,unknown> };

export async function loadPublishedProducts(category?:string):Promise<PublishedProduct[] | null> {
  const base = process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "https://api-evasheet.webgramitsolution.com";
  const query = category ? "?category=" + encodeURIComponent(category) : "";
  let products: PublishedProduct[];
  try {
    const response = await fetch(base + "/api/products" + query, {cache:"no-store",signal:AbortSignal.timeout(6000)});
    if (!response.ok) throw new Error("Catalogue unavailable");
    products = await response.json();
  } catch {
    return null;
  }

  return products.filter(product => !category || product.category?.slug === category);
}

export async function PublishedProducts({ category, title, showEmpty = false }: {category?:string;title?:string;showEmpty?:boolean}) {
  const products = await loadPublishedProducts(category);
  if (!products) return showEmpty ? <p className="ev-container ev-pad">The product catalogue is temporarily unavailable. Please try again shortly.</p> : null;
  const items: ViewProduct[] = products.map(product => {
      const slug = product.category?.slug || "";
      return {
        ...product,
        category: slug.includes("rubber") ? "rubber" : "eva",
        art: findCategory(slug)?.art,
      };
    });
  return items.length || showEmpty ? <ProductCatalogue items={items} title={title} categorySlug={category}/> : null;
}

export async function CatalogueListing() {
  const published = await loadPublishedProducts();
  const items = new Map<string, ViewProduct>(
    catalogueProducts.map(product => [product.slug, {
      ...product,
      art: evaSheetCards.find(card => card.slug === product.slug)?.art,
    }]),
  );

  for (const product of published ?? []) {
    const slug = product.category?.slug || "";
    items.set(product.slug, {
      ...product,
      category: slug.includes("rubber") ? "rubber" : "eva",
      art: findCategory(slug)?.art ?? items.get(product.slug)?.art,
    });
  }

  return <ProductCatalogue items={[...items.values()]} title="Product Catalogue"/>;
}
