import type { ArtVariant } from "../components/material-art";

export type SheetCard = {
  price?: string | number | null;
  slug:string;
  title:string;
  art:ArtVariant;
  thickness?:[number,number];
  density?:[number,number];
  colors:string[];
  href?:string;
  photo?:string;
  description?:string;
  specs?:[string,string][];
};

export const evaSheetCards: SheetCard[] = [
  { slug:"eva-foam-sheet", title:"EVA Foam Sheet – Standard", art:"product-stack", thickness:[1,50], density:[30,200], colors:["Blue","Yellow","Red","Green","Black","White"] },
  { slug:"high-density-eva", title:"EVA High-Density Sheet", art:"eva-high-density", thickness:[5,50], density:[100,300], colors:["Black","Grey","White"] },
  { slug:"eva-roll", title:"EVA Roll Sheet", art:"eva-blue-roll", thickness:[1,10], colors:["Blue","Black","White"] },
  { slug:"eva-anti-skid", title:"EVA Anti-Skid Sheet", art:"eva-diamond", thickness:[3,20], density:[80,180], colors:["Black","Grey"] },
  { slug:"eva-soft-foam", title:"EVA Soft Foam Sheet", art:"eva-soft", thickness:[2,15], density:[30,80], colors:["Blue","Orange","Red","Yellow"] },
  { slug:"eva-custom-grade", title:"EVA Custom Grade Sheet", art:"eva-white", thickness:[1,50], colors:["White"] },
];
