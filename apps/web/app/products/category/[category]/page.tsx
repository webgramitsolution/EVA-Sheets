import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "../../../../components/showcase";
import { PublishedProducts } from "../../../../components/published-products";
import { findCategory } from "../../../../lib/product-categories";

export const dynamic = "force-dynamic";

export default async function CategoryPage({params}: {params:Promise<{category:string}>}) {
  const category = findCategory((await params).category);
  if (!category || !category.href.startsWith("/products/category/")) notFound();

  return <main className="ev-site ev-product-reference">
    <PageHero eyebrow="PRODUCT CATEGORY" title={category.title} description={category.description} art={category.art}/>
    <PublishedProducts category={category.slug} title={category.title + " Products"} showEmpty/>
    <div className="ev-container ev-pad">
      <Link className="ev-button ev-btnblue" href={"/request-quote?product=" + encodeURIComponent(category.title)}>Request a Quote</Link>
    </div>
  </main>;
}
