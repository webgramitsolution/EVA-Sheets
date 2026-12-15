import Link from "next/link";
import type {CatalogProduct} from "../lib/products";
export function ProductCard({product}:{product:CatalogProduct}){
return <article className="productcard">
  <div className={"productimage "+product.color}>
   {product.imageUrl?<img src={product.imageUrl} alt={product.name} loading="lazy" style={{height:"100%",width:"100%",objectFit:"cover"}}/>:
   <span className="sheetstack" aria-hidden="true"><i/><i/><i/><i/></span>}
  </div>
  <div className="productbody">
    <h3>{product.name}</h3><p>{product.description}</p>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
      <Link href={"/products/"+product.slug}>View Details →</Link>
      <Link href={"/request-quote?product="+encodeURIComponent(product.name)}>Get Quote ↗</Link>
    </div>
  </div>
</article>
}