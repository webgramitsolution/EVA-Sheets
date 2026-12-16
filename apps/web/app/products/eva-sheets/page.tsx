import { SheetCategoryPage } from "../../../components/sheet-category-page";
import { findCategory } from "../../../lib/product-categories";

export default function EvaSheetsPage() {
  return <SheetCategoryPage category={findCategory("eva-sheets")!}/>;
}
