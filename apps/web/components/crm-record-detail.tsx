"use client";

import { ArrowUpRight, FileText, Pencil, X } from "lucide-react";
import { displayStatus, type CrmRow } from "./crm-record-summary";

const currency=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"});
const date=(value?:string)=>value?new Date(value).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}):"—";

export function CrmRecordDetail({module,row,apiBase,onClose,onEdit,onCreateQuote}:{
 module:string;row:CrmRow;apiBase:string;onClose:()=>void;onEdit:()=>void;onCreateQuote:()=>void;
}){
 const product=module==="Products",quote=module==="Quotations";
 const title=product?row.name:quote?row.number:row.company;
 const fields:[string,unknown][]=product?
   [["SKU",row.sku],["Category",row.category?.name],["Price",row.price==null?"On request":currency.format(Number(row.price))],["Stock",row.stock],["Status",row.published?"Published":"Draft"],["Description",row.description]]:
   quote?[["Customer",row.customer?.company||row.lead?.company],["Amount",currency.format(Number(row.total)||0)],["Status",displayStatus(row.status??"")],["Created on",date(row.createdAt)],["Lead reference",row.lead?.reference]]:
   [["Contact person",row.contactName],["Email",row.email],["Phone",row.phone],["GSTIN",row.gstin],["Address",row.address],["Created on",date(row.createdAt)]];
 const image=row.imageFiles?.[0];
 return <aside className="eva-record-detail eva-panel" aria-label={`${module} details`}>
  <header><div><small>{product?"PRODUCT DETAILS":quote?"QUOTATION DETAILS":"CUSTOMER DETAILS"}</small><h3>{title}</h3></div><button type="button" aria-label="Close record details" onClick={onClose}><X size={19}/></button></header>
  {product&&image&&<img className="eva-record-photo" src={`${apiBase}/api/products/images/${encodeURIComponent(image.id)}`} alt={title}/>}
  <dl>{fields.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value==null||value===""?"—":String(value)}</dd></div>)}</dl>
  {quote&&Array.isArray(row.items)&&row.items.length>0&&<section><h4>Line items</h4><ul>{row.items.map((item:CrmRow)=><li key={item.id}>{item.description} · {item.quantity} {item.unit}</li>)}</ul></section>}
  <div className="eva-record-actions">
   {product&&<><button type="button" className="eva-primary" onClick={onEdit}><Pencil size={15}/> Edit Product</button>{row.published&&<a href={`/products/${encodeURIComponent(row.slug)}`}>View on Website <ArrowUpRight size={15}/></a>}</>}
   {quote&&<><a href={`${apiBase}/api/admin/quotations/${encodeURIComponent(row.id)}/pdf`} target="_blank" rel="noreferrer"><FileText size={16}/> Open PDF</a><button type="button" className="eva-primary" onClick={onEdit}>Manage Quotation</button></>}
   {!product&&!quote&&<button type="button" className="eva-primary" onClick={onCreateQuote}>Create Quote</button>}
  </div>
 </aside>;
}
