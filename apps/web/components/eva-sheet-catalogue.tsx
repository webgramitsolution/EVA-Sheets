"use client";
import { productPriceLabel } from "../lib/product-price";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, FileText, Filter, Layers, RotateCcw, Search } from "lucide-react";
import { MaterialArt } from "./material-art";
import { StickySidebar } from "./sticky-sidebar";
import type { SheetCard } from "../lib/sheet-cards";
import { products } from "../lib/catalog";

const thicknesses: [number,number][] = [[1,2],[3,5],[6,10],[11,20],[21,Infinity]];
const densities: [number,number][] = [[30,50],[51,80],[81,120],[121,200],[201,300]];
const swatches = {Blue:"#0873f7",Yellow:"#ffc915",Red:"#ee203b",Green:"#00966f",Black:"#141820",White:"#fff",Grey:"#89939d",Orange:"#ff820e"};
const label = ([low, high]: [number,number]) => high===Infinity ? "Above 20" : low+" – "+high;
const overlaps = (a: [number,number], b: [number,number]) => a[0]<=b[1]&&b[0]<=a[1];
function toggle<T>(values:T[],value:T){return values.includes(value)?values.filter(item=>item!==value):[...values,value]}

export function EvaSheetCatalogue({items,title,category,unavailable=false,fourAcross=false}:{items:SheetCard[];title:string;category:string;unavailable?:boolean;fourAcross?:boolean}){
  const [thickness,setThickness]=useState<number[]>([]),[density,setDensity]=useState<number[]>([]);
  const [colors,setColors]=useState<string[]>([]),[query,setQuery]=useState(""),[sort,setSort]=useState("featured");
  const shown=items.filter(p=>(p.title+" "+(p.description||"")).toLowerCase().includes(query.trim().toLowerCase())
    &&(!thickness.length||p.thickness&&thickness.some(i=>overlaps(p.thickness!,thicknesses[i])))
    &&(!density.length||p.density&&density.some(i=>overlaps(p.density!,densities[i])))
    &&(!colors.length||colors.some(c=>p.colors.includes(c))));
  if(sort==="az")shown.sort((a,b)=>a.title.localeCompare(b.title));
  if(sort==="za")shown.sort((a,b)=>b.title.localeCompare(a.title));
  return <section className="ev-container ev-catalogwrap ev-pad ev-eva-catalogue">
    <StickySidebar mobileLabel="Filters" label={category+" product filters"}><div className="ev-filterpanel">
      <div className="ev-filterhead"><Filter size={20}/> Filter Products</div>
      {([{title:"Thickness (mm)",ranges:thicknesses,values:thickness,change:setThickness},{title:"Density (kg/m³)",ranges:densities,values:density,change:setDensity}]).map(group=>
        <fieldset className="ev-eva-facet" key={group.title}><legend>{group.title}</legend>{group.ranges.map((range,i)=>
          <label key={i}><input type="checkbox" checked={group.values.includes(i)} onChange={()=>group.change(toggle(group.values,i))}/>{label(range)}</label>)}</fieldset>)}
      <fieldset className="ev-eva-facet"><legend>Color</legend><div className="ev-eva-colors">{Object.entries(swatches).map(([name,color])=>
        <button type="button" key={name} style={{backgroundColor:color}} aria-label={name} title={name} aria-pressed={colors.includes(name)} onClick={()=>setColors(toggle(colors,name))}/>)}</div></fieldset>
      <div className="ev-filterfoot"><button type="button" onClick={()=>{setThickness([]);setDensity([]);setColors([]);setQuery("");setSort("featured")}}><RotateCcw size={15}/> Reset Filters</button></div>
    </div></StickySidebar>
    <div className="ev-catalogmain">
      <div className="ev-cataloghead"><div><h2>{title}</h2><p>{unavailable?"Live listings are temporarily unavailable.":"Compare material options and confirm specifications when requesting a quote."}</p></div>
        <div className="ev-eva-search"><label><Search size={16}/><input aria-label={"Search "+category} placeholder="Search products…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select></div></div>
      <div className={fourAcross?"ev-catalogcards ev-rubber-product-grid":"ev-catalogcards"}>{shown.map(p=>{
        const quoteHref="/request-quote?product="+encodeURIComponent(p.title);
        const href=p.href??"/products/"+p.slug;
        return <article key={p.slug}>
        <Link className="ev-catalogimage" href={href||quoteHref} aria-label={p.title}>{p.photo?<img src={p.photo} alt={p.title} className="ev-realproductimage" loading="lazy"/>:<MaterialArt variant={p.art}/>}</Link>
        <div><h3>{p.title}</h3>{p.description&&<p>{p.description}</p>}<p className="ev-product-price">{productPriceLabel(p.price)}</p><ul>{p.specs?.map(([key,value])=><li key={key}><Layers size={14}/>{key}: {value}</li>)}
          {!p.specs&&p.thickness&&<li><Layers size={14}/>Thickness: {p.slug==="eva-custom-grade"?"As required":label(p.thickness)+" mm"}</li>}
          {!p.specs&&p.thickness&&<li><Layers size={14}/>{p.density?"Density: "+label(p.density)+" kg/m³":products.find(x=>x.slug===p.slug)?.highlights[0]}</li>}
          {!p.specs&&p.colors.length>0&&<li><Layers size={14}/>Colors: {p.colors.length>3?"Multiple":p.colors.join(", ")}</li>}
        </ul><div className="ev-catalogactions">
          {href&&<Link href={href}>View Details <ArrowRight size={13}/></Link>}
          <Link className="ev-quoteoutline" href={quoteHref}><FileText size={13}/>Request Quote</Link>
        </div></div>
      </article>})}</div>
      {!shown.length&&<p className="ev-emptyproducts">No products match these filters.</p>}
    </div>
  </section>;
}
