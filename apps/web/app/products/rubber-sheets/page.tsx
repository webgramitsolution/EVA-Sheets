import { SheetCategoryPage } from "../../../components/sheet-category-page";
import { findCategory } from "../../../lib/product-categories";

export default function RubberSheetsPage() {
  return <SheetCategoryPage category={findCategory("rubber-sheets")!}/>;
}
