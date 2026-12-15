import Link from "next/link";
import {notFound} from "next/navigation";
import {findProduct} from "../../../lib/products";
export default async function ProductDetail({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const product=await findProduct(slug);if(!product)notFound();
 return <main>
  <section className="pagehero small"><div className="container"><p className="eyebrow">PRODUCT DETAILS</p><h1>{product.name}</h1><p>Technical information and bulk quotation requests.</p></div></section>
  <section className="section container detailgrid">
    <div className={"detailvisual "+product.color}>{product.imageUrl?<img src={product.imageUrl} alt={product.name} style={{height:"100%",width:"100%",objectFit:"cover"}}/>:<span className="sheetstack huge" aria-hidden="true"><i/><i/><i/><i/></span>}</div>
    <div className="detailinfo"><p className="eyebrow blue">INDUSTRIAL MATERIAL</p><h2>{product.name}</h2><p>{product.description}</p>
      {product.sku&&<p><b>SKU:</b> {product.sku}</p>}
      <h3>Product Highlights</h3><ul>{product.highlights.map(h=><li key={h}>✓ {h}</li>)}</ul>
      <div className="specbox"><h3>Technical Specifications</h3>
       {product.specifications&&Object.keys(product.specifications).length?<dl>{Object.entries(product.specifications).map(([k,v])=><div key={k} style={{display:"flex",justifyContent:"space-between",padding:10,borderBottom:"1px solid #c7d9e9",gap:15}}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>:<p>Thickness, size, density and other technical parameters will be confirmed by the manufacturer.</p>}
      </div>
      <div className="actions"><Link className="btn primary" href={"/request-quote?product="+encodeURIComponent(product.name)}>Request a Quote ↗</Link><Link href="/contact" className="btn secondary">Contact Sales</Link></div>
    </div>
  </section>
 </main>
}