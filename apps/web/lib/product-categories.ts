import type { ArtVariant } from "../components/material-art";

export const productCategories = [
  { slug: "eva-sheets", title: "EVA Sheets", description: "Lightweight, flexible sheets in various densities, thicknesses and colors.", art: "product-stack", href: "/products/eva-sheets" },
  { slug: "rubber-sheets", title: "Rubber Sheets", description: "Wear-resistant sheets for industrial and commercial applications.", art: "rubber", href: "/products/industrial-rubber-sheet", detailHref: "/products/industrial-rubber-sheet" },
  { slug: "anti-skid-rubber-sheets", title: "Anti-Skid Rubber Sheets", description: "Textured sheets for industrial and high-traffic surfaces.", art: "catalog-anti-skid", href: "/products/category/anti-skid-rubber-sheets" },
  { slug: "eva-co-polymer-sheets", title: "EVA Co-Polymer Sheets", description: "EVA grades for applications requiring flexibility and durability.", art: "catalog-co-polymer", href: "/products/category/eva-co-polymer-sheets" },
  { slug: "nitrile-rubber-sheets", title: "Nitrile Rubber Sheets", description: "Nitrile grades for applications with oil or abrasion exposure.", art: "catalog-nitrile", href: "/products/category/nitrile-rubber-sheets" },
  { slug: "custom-cut-sheets", title: "Custom Cut Sheets", description: "Sheet materials cut to your specified dimensions and shape.", art: "catalog-custom-cut", href: "/products/category/custom-cut-sheets" },
] satisfies {slug:string;title:string;description:string;art:ArtVariant;href:string;detailHref?:string}[];

export function findCategory(slug: string) {
  return productCategories.find(category => category.slug === slug);
}
