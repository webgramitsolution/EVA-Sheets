import { notFound } from "next/navigation";
import { SheetCategoryPage } from "../../../../components/sheet-category-page";
import { findCategory } from "../../../../lib/product-categories";

export default async function CategoryPage({params}: {params:Promise<{category:string}>}) {
  const category = findCategory((await params).category);
  if (!category || !category.href.startsWith("/products/category/")) notFound();
  return <SheetCategoryPage category={category}/>;
}
