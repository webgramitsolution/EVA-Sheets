import Link from "next/link";
import {ArrowUpRight,ArrowRight,ShieldCheck,Layers,Package,Truck,Settings2,Handshake,Factory,Globe2,CheckCircle2,Box,Download,HardHat,BriefcaseMedical,Dumbbell,Car,Microchip,Footprints,Activity,Mail,Phone,MessageCircle,MoveUpRight,BookOpen,ClipboardList,FileCheck2,BookMarked,Zap,Search,Tag,Headphones,Shield,Leaf,MousePointerClick,Cog,MapPin,Ruler,Palette,Grid3X3} from "lucide-react";
import {MaterialArt,type ArtVariant} from "./material-art";
export const industryData:{title:string;desc:string;art:ArtVariant;icon:any}[]=[
{title:"Footwear",desc:"Cushioning, insoles, midsoles and performance components.",art:"footwear",icon:Footprints},
{title:"Packaging",desc:"Protective, shock-absorbing and custom-fit packaging materials.",art:"packaging",icon:Package},
{title:"Automotive",desc:"Vibration damping, insulation and interior cushioning materials.",art:"auto",icon:Car},
{title:"Sports & Leisure",desc:"Gym mats, play mats and other recreational applications.",art:"sports",icon:Dumbbell},
{title:"Electrical & Insulation",desc:"Protective and insulating material applications.",art:"electrical",icon:Zap},
{title:"Construction",desc:"Expansion joints, padding and sealing applications.",art:"construction",icon:HardHat},
{title:"Industrial & Engineering",desc:"Gaskets, liners and vibration-management materials.",art:"industrial",icon:Cog},
{title:"Medical & Healthcare",desc:"Cushioning and padding for healthcare equipment.",art:"medical",icon:BriefcaseMedical},
{title:"Electronics",desc:"Protective packaging and cushioning for electronic components.",art:"electronics",icon:Microchip},
{title:"General Use",desc:"Multi-purpose sheets for fabrication and custom requirements.",art:"colors",icon:Grid3X3}
];
export const productData:{title:string;slug:string;desc:string;art:ArtVariant;category:string}[]=[
{title:"EVA Sheets",slug:"eva-foam-sheet",desc:"Lightweight, flexible sheet materials in multiple colors and options.",art:"stack",category:"eva"},
{title:"Rubber Sheets",slug:"industrial-rubber-sheet",desc:"Industrial-grade rubber materials for a wide range of uses.",art:"rubber",category:"rubber"},
{title:"Anti-Skid Rubber Sheets",slug:"anti-skid-rubber",desc:"Textured sheets for surface protection and grip.",art:"texture",category:"rubber"},
{title:"EVA Co-Polymer Sheets",slug:"high-density-eva",desc:"Material options for specialized industrial applications.",art:"sheets",category:"eva"},
{title:"Foam Roll Sheets",slug:"eva-roll",desc:"Flexible roll-format sheet materials for bulk buyers.",art:"colors",category:"eva"},
{title:"Custom Cut Sheets",slug:"custom-cut-sheets",desc:"Sheet cutting and dimensions matched to buyer requirements.",art:"tiles",category:"rubber"}
];
export function PageHero({eyebrow,title,accent,description,art="stack",features=[],small=false}:{eyebrow:string,title:React.ReactNode,accent?:string,description:string,art?:ArtVariant,features?:{icon:any;label:string}[],small?:boolean}){return <section className={"ev-pagehero "+(small?"is-small":"")}><div className="ev-container"><MaterialArt variant={art} className="ev-heroart"/><div className="ev-hero-copy"><div className="ev-minilabel">{eyebrow.toUpperCase()}</div><h1>{title} {accent&&<span>{accent}</span>}</h1><p>{description}</p>{features.length>0&&<div className="ev-herofeatures">{features.map(({icon:Icon,label})=><div key={label}><Icon size={31} strokeWidth={1.6}/><small>{label}</small></div>)}</div>}</div></div></section>}
export function CTA({title="Need a Custom Sheet Solution?",desc="Tell us your requirements and our team can prepare a suitable industrial quotation.",button="Request a Quote",icon:Icon=Handshake}:{title?:string,desc?:string,button?:string,icon?:any}){return <section className="ev-container ev-cta"><Icon size={52} strokeWidth={1.5}/><h2>{title}</h2><p>{desc}</p><Link href="/request-quote" className="ev-button ev-btnwhite">{button} <ArrowUpRight size={16}/></Link></section>}
export function ProductTile({item}:{item:typeof productData[number]}){return <article className="ev-producttile"><Link className="ev-productimage" href={"/products/"+item.slug}><MaterialArt variant={item.art}/></Link><div className="ev-producttilebody"><h3>{item.title}</h3><p>{item.desc}</p><Link href={"/products/"+item.slug}>View Details <ArrowRight size={16}/></Link></div></article>}
export function SectionTitle({kicker,title,desc}:{kicker?:string;title:string;desc?:string}){return <div className="ev-sectiontitle">{kicker&&<span>{kicker}</span>}<h2>{title}</h2>{desc&&<p>{desc}</p>}</div>}
export function FeatureRow({items}:{items:{icon:any;title:string;subtitle?:string}[]}){return <div className="ev-feature-row">{items.map(({icon:Icon,title,subtitle})=><div key={title}><Icon size={31} strokeWidth={1.7}/><b>{title}</b>{subtitle&&<span>{subtitle}</span>}</div>)}</div>}
export function IndustryCards({compact=false}:{compact?:boolean}){return <div className={"ev-industrycards "+(compact?"compact":"")}>{industryData.map(({icon:Icon,art,title,desc})=><Link href={"/request-quote?industry="+encodeURIComponent(title)} key={title} className="ev-industrycard"><div className="ev-industryimage"><MaterialArt variant={art}/></div><div className="ev-industrystamp"><Icon size={23}/></div><div className="ev-industrybody"><h3>{title}</h3><p>{desc}</p><span className="ev-roundarrow"><ArrowUpRight size={16}/></span></div></Link>)}</div>}
export {ShieldCheck,Layers,Package,Truck,Settings2,Handshake,Factory,Globe2,CheckCircle2,Box,Download,HardHat,BriefcaseMedical,Dumbbell,Car,Microchip,Footprints,Activity,Mail,Phone,MessageCircle,MoveUpRight,BookOpen,ClipboardList,FileCheck2,BookMarked,Zap,Search,Tag,Headphones,Shield,Leaf,MousePointerClick,Cog,MapPin,Ruler,Palette,Grid3X3};
