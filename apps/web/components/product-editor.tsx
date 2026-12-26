"use client";
import {MaterialArt} from "./material-art";
import {findCategory} from "../lib/product-categories";
import {useEffect,useState} from "react";
import {ArrowLeft,UploadCloud,Package,Save,Plus,Trash2,CheckCircle2,Image as ImageIcon} from "lucide-react";
type Item={id:string;name:string;slug:string;sku?:string|null;description?:string;categoryId?:string|null;published?:boolean;price?:string|number|null;specifications?:Record<string,unknown>;imageFiles?:{id:string;filename:string}[]};
type Cat={id:string;name:string;slug:string};
const asset=(id:string)=>(process.env.NEXT_PUBLIC_API_URL||"https://api-evasheet.webgramitsolution.com")+"/api/admin/products/images/"+id;
export default function ProductEditor({api,item,close,saved}:{api:(path:string,opts?:RequestInit)=>Promise<any>;item?:Item|null;close:()=>void;saved:()=>void}){
const [name,setName]=useState(item?.name||""),[slug,setSlug]=useState(item?.slug||""),[sku,setSku]=useState(item?.sku||""),[description,setDescription]=useState(item?.description||""),[category,setCategory]=useState(item?.categoryId||""),[categories,setCategories]=useState<Cat[]>([]),[price,setPrice]=useState(item?.price == null ? "" : String(item.price)),[published,setPublished]=useState(Boolean(item?.published)),[images,setImages]=useState(item?.imageFiles||[]),[files,setFiles]=useState<File[]>([]),[specs,setSpecs]=useState<{key:string;value:string}[]>(Object.entries(item?.specifications||{}).map(([key,value])=>({key,value:String(value)}))),[error,setError]=useState(""),[busy,setBusy]=useState(false),[stored,setStored]=useState<Item|null>(item||null);
useEffect(()=>{api("/api/admin/categories").then(setCategories).catch(e=>setError(String(e)))},[]);
const [filePreviews,setFilePreviews]=useState<string[]>([]);
useEffect(()=>{
 const urls=files.map(file=>URL.createObjectURL(file));
 setFilePreviews(urls);
 return ()=>urls.forEach(url=>URL.revokeObjectURL(url));
},[files]);
const selectedCategory=categories.find(option=>option.id===category);
const previewImage=filePreviews[0]||(images[0]?asset(images[0].id):"");
function setNameAuto(value:string){setName(value);if(!stored)setSlug(value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""))}
async function newCategory(){const name=prompt("New product category name");if(!name?.trim())return;try{const created=await api("/api/admin/categories",{method:"POST",body:JSON.stringify({name:name.trim(),slug:name.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")})});setCategories(v=>[...v,created]);setCategory(created.id)}catch(e){setError(String(e))}}
async function submit(){setError("");if(name.trim().length<2||!slug.match(/^[a-z0-9-]+$/)){setError("Enter a valid product name and URL slug.");return}if(!category){setError("Select a product category.");return}setBusy(true);try{
const data={name,slug,sku:sku||null,description,categoryId:category||null,published,price:price.trim()===""?null:Number(price), specifications:Object.fromEntries(specs.filter(s=>s.key.trim()).map(s=>[s.key.trim(),s.value]))};
let product=stored;
if(!product)product=await api("/api/admin/products",{method:"POST",body:JSON.stringify({...data,published:published&&!files.length})});
else product=await api("/api/admin/products/"+product.id,{method:"PUT",body:JSON.stringify({...data,published:published&&(!files.length||Boolean(product.published))})});
if(!product)throw Error("Product save returned no record");
setStored(product);
if(files.length){const fd=new FormData();files.forEach(f=>fd.append("images",f));const base=process.env.NEXT_PUBLIC_API_URL||"https://api-evasheet.webgramitsolution.com";const response=await fetch(base+"/api/admin/products/"+product.id+"/images",{method:"POST",credentials:"include",body:fd});const result=await response.json();if(!response.ok)throw Error(result.error||"Image upload failed");setImages(v=>[...v,...result]);setFiles([]);if(published&&!product.published)await api("/api/admin/products/"+product.id,{method:"PUT",body:JSON.stringify(data)})}
saved();close();
}catch(e){setError(e instanceof Error?e.message:String(e))}finally{setBusy(false)}}
async function removeImage(id:string){if(!confirm("Delete this image from the product?"))return;try{await api("/api/admin/products/images/"+id,{method:"DELETE"});setImages(v=>v.filter(x=>x.id!==id))}catch(e){setError(String(e))}}
return <div className="eva-peditoroverlay"><div className="eva-peditor"><header><div><button className="eva-qback" onClick={close}><ArrowLeft size={16}/> Back to Products</button><h2><Package size={26}/>{stored?"Edit Product":"Add New Product"}</h2><p>Manage technical specifications, image gallery, prices and website publication.</p></div><button disabled={busy} className="eva-qprimary" onClick={submit}><Save size={17}/>{busy?"Saving…":"Save Product"}</button></header>{error&&<div className="eva-qerror" role="alert">{error}</div>}
<div className="eva-peditorcolumns"><div><section><h3>Basic Information</h3><div className="eva-pfields"><label>Product Name *<input value={name} onChange={e=>setNameAuto(e.target.value)} placeholder="EVA Foam Sheet"/></label><label>SKU / Product Code<input value={sku} onChange={e=>setSku(e.target.value)} placeholder="EVA-FOAM-001"/></label><label>Category *<div className="eva-categoryselect"><select value={category} onChange={e=>setCategory(e.target.value)}><option value="">Select category</option>{categories.map(x=><option value={x.id} key={x.id}>{x.name}</option>)}</select><button onClick={newCategory}>+ New</button></div></label><label>Product URL Slug *<input value={slug} onChange={e=>setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,""))}/></label></div></section>
<section><h3>Product Description</h3><textarea className="eva-pdescription" rows={6} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe grade, materials, intended applications and other verified details."/></section>
<section><div className="eva-qsectiontitle"><h3>Technical Specifications</h3><button onClick={()=>setSpecs(v=>[...v,{key:"",value:""}])}><Plus size={15}/> Add Specification</button></div>{specs.map((x,i)=><div key={i} className="eva-specrow"><input placeholder="e.g. Thickness" value={x.key} onChange={e=>setSpecs(v=>v.map((s,j)=>j===i?{...s,key:e.target.value}:s))}/><input placeholder="e.g. 5 mm" value={x.value} onChange={e=>setSpecs(v=>v.map((s,j)=>j===i?{...s,value:e.target.value}:s))}/><button onClick={()=>setSpecs(v=>v.filter((_,j)=>j!==i))} aria-label="Remove specification"><Trash2 size={15}/></button></div>)}{!specs.length&&<p className="eva-fieldhint">Add thickness, density, sheet size, hardness and color specifications.</p>}</section></div>
<div><section><h3><ImageIcon size={19}/> Product Images</h3><div className="eva-pgallery">{images.map(x=><div key={x.id}><img src={asset(x.id)} alt={x.filename}/><button onClick={()=>removeImage(x.id)} aria-label="Delete image"><Trash2 size={15}/></button></div>)}{files.map((f,i)=><div key={f.name+i}><img src={filePreviews[i]} alt={f.name}/><span>New</span></div>)}<label className="eva-pupload"><UploadCloud size={32}/><strong>Add Product Images</strong><small>JPEG / PNG / WEBP · 5 MB each</small><input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={e=>{const incoming=Array.from(e.target.files||[]);if(incoming.some(f=>f.size>5*1024*1024)){setError("Each image must be 5 MB or less.");return}setFiles(incoming.slice(0,6))}}/></label></div></section>
<section><h3>Pricing & Publication</h3><div className="eva-pfields"><label>Indicative Price (₹)<input min="0" type="number" step="0.01" value={price} onChange={e=>setPrice(e.target.value)}/></label><label>Website Visibility<select value={published?"yes":"no"} onChange={e=>setPublished(e.target.value==="yes")}><option value="no">Draft / Hidden</option><option value="yes">Published / Public</option></select></label></div><div className="eva-publishnote"><CheckCircle2 size={20}/><span>Published products appear in the customer-facing catalogue. Only publish real, client-approved product information.</span></div></section>
<section className="eva-psummary"><h3>Website Card Preview</h3>
<div className="ev-catalogcards" style={{gridTemplateColumns:"minmax(0,1fr)"}}><article>
<div className="ev-catalogimage">{previewImage?<img className="ev-realproductimage" src={previewImage} alt={name||"Product preview"}/>:<MaterialArt variant={findCategory(selectedCategory?.slug||"")?.art}/>}</div>
<div><h3>{name||"Product Name"}</h3><p>{description||"Enter product description…"}</p>
<small>{selectedCategory?.name||"Select a category"} · {published?"Public":"Draft"}</small>
<div className="ev-catalogactions"><span>View Details →</span><span>Request Quote ↗</span></div></div>
</article></div><small>SKU {sku||"—"} · /products/{slug||"your-product"}</small>
</section></div></div></div></div>}
