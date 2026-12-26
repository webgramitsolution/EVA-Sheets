const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function productPriceLabel(price?: string | number | null): string {
  if (price == null || (typeof price === "string" && !price.trim())) return "Price on enquiry";
  const amount = Number(price);
  return Number.isFinite(amount) && amount >= 0 ? rupees.format(amount) : "Price on enquiry";
}
