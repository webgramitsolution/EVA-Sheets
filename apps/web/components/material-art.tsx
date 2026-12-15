"use client";
import React from "react";
export type ArtVariant="stack"|"roll"|"manufacturing"|"rubber"|"texture"|"factory"|"sports"|"auto"|"packaging"|"construction"|"medical"|"electronics"|"footwear"|"industrial"|"quality"|"colors"|"tiles"|"sheets"|"lab";
export function MaterialArt({variant="stack",className="",label}:{variant?:ArtVariant,className?:string,label?:string}){
if(["roll","rubber","manufacturing","industrial"].includes(variant)){return <img className={"visual-art "+className} src="/media/eva-rolls.png" alt={label||"Real EVA sheet roll materials and sheet manufacturing equipment — illustrative reference"} loading={variant==="roll"?"eager":"lazy"}/>}
if(["factory","quality","lab"].includes(variant)){return <img className={"visual-art "+className} src="/media/factory-line.jpg" alt={label||"Illustrative modern manufacturing equipment — not the client's own factory"} loading="lazy"/>}
const approvedAssets:Partial<Record<ArtVariant,string>>={stack:"hero-sheets.webp",roll:"product-roll.webp",manufacturing:"factory.webp",rubber:"product-rubber.webp",texture:"product-antiskid.webp",factory:"building.webp",colors:"product-custom.webp",sheets:"product-eva.webp",tiles:"product-eva-detail.webp",industrial:"factory.webp",quality:"factory.webp",lab:"factory.webp"};
const [assetFailed,setAssetFailed]=React.useState(false);
if(approvedAssets[variant]&&!assetFailed){return <img className={"visual-art "+className} src={"/media/"+approvedAssets[variant]} alt={label||"Reference-approved illustrative EVA and rubber product imagery"} onError={()=>setAssetFailed(true)} loading={variant==="stack"?"eager":"lazy"}/>}
const isDark=["roll","rubber","texture","industrial"].includes(variant);
const colors=["#1268f4","#ffcf17","#f72f38","#05ae84","#17232f"];
const rollCols=variant==="roll"||variant==="manufacturing"||variant==="industrial"?["#116df9","#101c2d","#f42b3f"]:variant==="colors"?["#9036c5","#ea3160","#056df4"]:["#0b6af1","#172232","#fbc517"];
const unique=variant;
return <svg className={"visual-art "+className} viewBox="0 0 640 390" role="img" aria-label={label||"Conceptual illustration of EVA and rubber industrial materials"} preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id={"bg-"+unique} x1="0" y1="0" x2="1" y2="1"><stop stopColor={isDark?"#09131d":"#1b4b73"}/><stop offset="1" stopColor={isDark?"#627789":"#dce9f6"}/></linearGradient>
<linearGradient id={"sh-"+unique} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffffff" stopOpacity=".3"/><stop offset=".48" stopColor="#000" stopOpacity=".03"/><stop offset="1" stopColor="#000" stopOpacity=".48"/></linearGradient>
<filter id={"noise-"+unique} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".34" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".14"/></feComponentTransfer></filter>
<filter id={"blur-"+unique}><feGaussianBlur stdDeviation="17"/></filter>
</defs>
<rect width="640" height="390" fill={"url(#bg-"+unique+")"}/>
<g opacity=".16" filter={"url(#blur-"+unique+")"} fill="#091927"><rect x="30" y="10" width="30" height="370"/><rect x="145" y="10" width="19" height="370"/><rect x="300" y="10" width="24" height="370"/><rect x="490" y="0" width="30" height="390"/><rect x="0" y="80" width="640" height="18"/></g>
{variant==="stack"||variant==="sheets"||variant==="colors"||variant==="tiles"?
<g transform="translate(30 10)">
<ellipse cx="336" cy="333" rx="283" ry="44" fill="#021727" opacity=".3" filter={"url(#blur-"+unique+")"}/>
{colors.slice(0,variant==="sheets"?4:5).map((c,i)=>{
const off=i*43,yy=95+off;
return <g key={i}><path d={`M 85 ${yy} L 397 ${yy-68} Q 410 ${yy-70} 424 ${yy-65} L 585 ${yy-4} Q 598 ${yy+1} 584 ${yy+7} L 258 ${yy+91} Q 248 ${yy+95} 236 ${yy+89} L 81 ${yy+20} Q 67 ${yy+12} 85 ${yy} Z`} fill={c} stroke="#ffffff" strokeOpacity=".22" strokeWidth="2"/>
<path d={`M 81 ${yy+13} L 245 ${yy+90} Q 251 ${yy+93} 260 ${yy+88} L 584 ${yy+5} L 584 ${yy+27} L 255 ${yy+111} Q 245 ${yy+115} 235 ${yy+109} L 81 ${yy+33} Z`} fill={c} stroke="#000" strokeOpacity=".28" strokeWidth="2"/>
<path d={`M 81 ${yy+13} L 245 ${yy+90} L 245 ${yy+111} L 81 ${yy+33} Z`} fill="#071522" opacity=".25"/>
<path d={`M 85 ${yy} L 397 ${yy-68} Q 410 ${yy-70} 424 ${yy-65} L 585 ${yy-4} L 258 ${yy+91} L 81 ${yy+13} Z`} fill={"url(#sh-"+unique+")"}/>
</g>})}
</g>:
variant==="roll"||variant==="rubber"||variant==="manufacturing"||variant==="industrial"?
<g transform="rotate(-13 325 205)">
<ellipse cx="330" cy="320" rx="280" ry="43" fill="#000" opacity=".35" filter={"url(#blur-"+unique+")"}/>
{rollCols.map((c,i)=><g key={i} transform={`translate(${i*22} ${i*87-25})`}>
<rect x="95" y="112" width="430" height="102" rx="49" fill={c} stroke="#14202c" strokeWidth="6"/>
<rect x="96" y="112" width="430" height="102" rx="49" fill={"url(#sh-"+unique+")"}/>
<ellipse cx="520" cy="163" rx="49" ry="50" fill={c} stroke="#06101d" strokeWidth="8"/>
<ellipse cx="522" cy="163" rx="30" ry="33" fill="#061320" stroke="#677a84" strokeWidth="7"/>
<ellipse cx="522" cy="163" rx="15" ry="18" fill="#020812"/>
</g>)}
</g>:
variant==="factory"||variant==="quality"||variant==="lab"?
<g>
<rect x="68" y="68" width="506" height="258" rx="9" fill="#a9c9e1" stroke="#edf7ff" strokeWidth="5"/>
<rect x="68" y="68" width="506" height="44" fill="#ebf3fa"/>
{Array.from({length:8},(_,i)=><rect key={i} x={85+i*59} y="126" width="45" height="137" fill={i%2===0?"#075183":"#14476d"} opacity=".9"/>)}
<rect x="242" y="222" width="172" height="103" fill="#142c46"/>
<rect x="260" y="245" width="135" height="80" fill="#1e5b91"/>
<path d="M52 335 L589 335 L620 390 L10 390 Z" fill="#b3c3c4"/>
<path d="M290 258 L320 238 L405 256 L370 277 Z" fill="#0a90d9"/>
<path d="M320 237 L333 227 L417 246 L405 255 Z" fill="#04b78b"/>
</g>:
variant==="sports"||variant==="auto"||variant==="packaging"||variant==="construction"||variant==="medical"||variant==="electronics"||variant==="footwear"?
<g>
<path d="M65 295 L360 112 L581 210 L283 371 Z" fill="#07151e" opacity=".28" filter={"url(#blur-"+unique+")"}/>
<path d="M65 245 L360 73 L582 185 L283 355 Z" fill={variant==="sports"?"#055ce9":variant==="packaging"?"#272f37":variant==="construction"?"#d5d8d7":variant==="medical"?"#328cdd":"#253643"} stroke="#e8f0f5" strokeOpacity=".2" strokeWidth="3"/>
<path d="M65 245 L283 355 L283 379 L65 267 Z" fill="#0d2541"/>
<path d="M283 355 L582 185 L582 210 L283 379 Z" fill="#091725"/>
{variant==="sports"&&Array.from({length:6},(_,i)=><path key={i} d={`M ${130+i*57} ${255-i*31} L ${349+i*21} ${352-i*13}`} stroke="#8fd1ff" opacity=".5" strokeWidth="3"/>)}
{variant==="electronics"&&<g stroke="#6bd6ab" strokeWidth="4"><path d="M320 145 L380 193 L333 240 L276 190 Z" fill="#0a6f63"/><circle cx="365" cy="211" r="12" fill="#052c32"/></g>}
</g>:<g><rect x="120" y="95" width="410" height="210" rx="15" fill="#06172a"/><rect x="151" y="127" width="360" height="146" rx="6" fill="#086eec"/></g>}
<rect x="0" y="0" width="640" height="390" filter={"url(#noise-"+unique+")"} opacity=".37"/>
</svg>};
