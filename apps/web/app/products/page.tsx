import Link from "next/link";
import {getProducts} from "../../lib/products";
import {ProductCard} from "../../components/product-card";
export default async function Products({searchParams}:{searchParams:Promise<{category?:string}>}){
 const {category}=await searchParams;const all=await getProducts();
 const visible=all.filter(p=>!category||p.category===category);
 return <main>
  <section className="pagehero"><div className="container"><p className="eyebrow">OUR PRODUCTS</p><h1>EVA & Rubber Sheet Product Range</h1><p>Explore industrial sheet materials and request a customized quotation.</p></div></section>
  <section className="section container cataloglayout">
    <aside className="categorysidebar"><h3>Product Categories</h3>
      <Link href="/products">All Products</Link><Link href="/products/eva-sheets">EVA Sheets</Link><Link href="/products/rubber-sheets">Rubber Sheets</Link><Link href="/request-quote" className="btn primary">Request Custom Quote →</Link>
    </aside>
    <div><div className="catalogheading"><h2>{category==="eva"?"EVA Sheets":category==="rubber"?"Rubber Sheets":"Our Products"}</h2><span>{visible.length} products</span></div>
      <div className="productgrid three">{visible.map(p=><ProductCard key={p.slug} product={p}/>)}</div>
    </div>
  </section>
 </main>
}