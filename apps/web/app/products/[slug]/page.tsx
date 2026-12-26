import { products } from "../../../lib/catalog";
import ProductDetail from "./product-detail";

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export default function ProductDetailPage() {
  return <ProductDetail/>;
}
