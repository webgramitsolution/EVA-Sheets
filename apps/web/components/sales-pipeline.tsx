"use client";

import { useState } from "react";
import { BarChart3, BriefcaseBusiness, Columns3, Layers, List, Plus, Target, Trophy, Users } from "lucide-react";

export const stages = ["NEW","CONTACTED","QUALIFIED","QUOTATION_SENT","NEGOTIATION","WON","LOST"];

const stageLabels: Record<string,string> = {
  NEW:"New Lead", CONTACTED:"Contacted", QUALIFIED:"Qualified", QUOTATION_SENT:"Quotation Sent",
  NEGOTIATION:"Negotiation", WON:"Won", LOST:"Lost",
};
const probability: Record<string,number> = {NEW:.1,CONTACTED:.2,QUALIFIED:.4,QUOTATION_SENT:.6,NEGOTIATION:.8};
const currency = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
type Lead = {
  id:string; company:string; name:string; status:string; source?:string; product?:string;
  priority?:string; estimatedValue?:number|string|null; createdAt?:string; assignedTo?:{id:string;name:string}|null;
};
const value = (lead:Lead) => Number(lead.estimatedValue) || 0;

export default function SalesPipeline({
  leads, onOpen, onMove, onAdd,
}: {leads:Lead[]; onOpen:(lead:Lead)=>void; onMove:(lead:Lead,stage:string)=>Promise<void>; onAdd:()=>void}) {
  const [view,setView]=useState("Kanban");
  const [query,setQuery]=useState("");
  const [product,setProduct]=useState("");
  const [owner,setOwner]=useState("");
  const [days,setDays]=useState("");
  const [moving,setMoving]=useState<string|null>(null);
  const products=[...new Set(leads.map(lead=>lead.product).filter(Boolean))];
  const owners=new Map(leads.flatMap(lead=>lead.assignedTo?[[lead.assignedTo.id,lead.assignedTo.name] as const]:[]));
  const filtered=leads.filter(lead=>
    [lead.company,lead.name,lead.product,lead.source].join(" ").toLowerCase().includes(query.trim().toLowerCase())
    &&(!product||lead.product===product)
    &&(!owner||lead.assignedTo?.id===owner)
    &&(!days||!!lead.createdAt&&Date.parse(lead.createdAt)>=Date.now()-Number(days)*86400000));
  const open=filtered.filter(lead=>lead.status!=="WON"&&lead.status!=="LOST");
  const won=filtered.filter(lead=>lead.status==="WON");
  const lost=filtered.filter(lead=>lead.status==="LOST");
  const metrics=[
    ["Total Leads",filtered.length,Users],
    ["Open Deals",open.length,BriefcaseBusiness],
    ["Pipeline Value",currency.format(open.reduce((n,lead)=>n+value(lead),0)),Layers],
    ["Expected Revenue",currency.format(open.reduce((n,lead)=>n+value(lead)*(probability[lead.status]??0),0)),Target],
    ["Won Deals",won.length,Trophy],
    ["Lost Deals",lost.length,BarChart3],
  ] as const;
  const groups=stages.map(stage=>({stage,leads:filtered.filter(lead=>lead.status===stage)}));

  async function move(lead:Lead,status:string){
    if(moving||lead.status===status)return;
    setMoving(lead.id);
    try{await onMove(lead,status)}finally{setMoving(null)}
  }
  function stageSelect(lead:Lead){
    return <select aria-label={`Stage for ${lead.company}`} value={lead.status} disabled={moving!==null} onChange={e=>void move(lead,e.target.value)}>
      {stages.map(stage=><option key={stage} value={stage}>{stageLabels[stage]}</option>)}
    </select>;
  }

  return <div className="eva-pipeline">
    <div className="eva-pipeline-metrics">{metrics.map(([name,number,Icon])=><article key={name}><Icon size={25}/><div><strong>{number}</strong><span>{name}</span></div></article>)}</div>
    <div className="eva-pipeline-tools">
      <div className="eva-pipeline-views" aria-label="Pipeline views">
        {[["Kanban",Columns3],["List",List],["Forecast",BarChart3]].map(([name,icon])=>{const Icon=icon as typeof List;return <button type="button" key={String(name)} aria-pressed={view===name} onClick={()=>setView(String(name))}><Icon size={16}/>{String(name)}</button>})}
      </div>
      <input aria-label="Search pipeline" placeholder="Search company, contact or product" value={query} onChange={e=>setQuery(e.target.value)}/>
      <select aria-label="Filter by product" value={product} onChange={e=>setProduct(e.target.value)}><option value="">All Products</option>{products.map(item=><option key={item}>{item}</option>)}</select>
      <select aria-label="Filter by owner" value={owner} onChange={e=>setOwner(e.target.value)}><option value="">All Owners</option>{[...owners].map(([id,name])=><option value={id} key={id}>{name}</option>)}</select>
      <select aria-label="Filter by date" value={days} onChange={e=>setDays(e.target.value)}><option value="">All Dates</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>
      <button type="button" className="eva-primary" onClick={onAdd}><Plus size={17}/> Add Lead</button>
    </div>
    {view==="Kanban"?<div className="eva-kanban">
      {groups.map(({stage,leads:records})=><section key={stage} data-stage={stage}>
        <div className="eva-stage-head"><h3>{stageLabels[stage]} <span>{records.length}</span></h3><strong>{currency.format(records.reduce((n,lead)=>n+value(lead),0))}</strong></div>
        {records.map(lead=><article className="eva-deal" key={lead.id}>
          <button type="button" className="eva-leadlink" onClick={()=>onOpen(lead)}>{lead.company}</button>
          <small>{lead.name}</small><p>{lead.product||"Product not specified"}</p>
          <strong>{lead.estimatedValue==null?"Value not recorded":currency.format(value(lead))}</strong>
          <div className="eva-deal-meta"><span className="eva-pill">{lead.priority||"MEDIUM"}</span><span>{lead.createdAt?new Date(lead.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short"}):""}</span></div>
          {stageSelect(lead)}
        </article>)}
        {!records.length&&<p className="eva-stage-empty">No leads at this stage.</p>}
      </section>)}
    </div>:view==="List"?<div className="eva-panel eva-tablewrap"><table><thead><tr><th>Company</th><th>Product</th><th>Owner</th><th>Value</th><th>Stage</th></tr></thead><tbody>
      {filtered.map(lead=><tr key={lead.id}><td><button className="eva-leadlink" onClick={()=>onOpen(lead)}>{lead.company}</button><small>{lead.name}</small></td><td>{lead.product||"—"}</td><td>{lead.assignedTo?.name||"Unassigned"}</td><td>{lead.estimatedValue==null?"—":currency.format(value(lead))}</td><td>{stageSelect(lead)}</td></tr>)}
    </tbody></table>{!filtered.length&&<div className="eva-empty">No matching leads.</div>}</div>:<div className="eva-panel eva-tablewrap"><table><thead><tr><th>Open Stage</th><th>Deals</th><th>Value</th><th>Forecast Weight</th><th>Expected Revenue</th></tr></thead><tbody>
      {groups.filter(({stage})=>stage in probability).map(({stage,leads:records})=>{const total=records.reduce((n,lead)=>n+value(lead),0);return <tr key={stage}><td>{stageLabels[stage]}</td><td>{records.length}</td><td>{currency.format(total)}</td><td>{probability[stage]*100}%</td><td>{currency.format(total*probability[stage])}</td></tr>})}
    </tbody></table></div>}
  </div>;
}
