import { ArrowUpRight, Box, ClipboardList, FileText, ShoppingCart, UserPlus, Users } from "lucide-react";

type Lead = {id:string; company?:string; name?:string; product?:string; source?:string; status?:string; createdAt?:string};
type Summary = {
  leads?:number; quotations?:number; orders?:number; tasks?:number;
  bySource?:{source:string;_count:number|{_all:number}}[];
  byStatus?:{status:string;_count:number|{_all:number}}[];
  latest?:Lead[];
};

const colors=["#0878f9","#16b974","#ffb119","#8e59ed","#f55f9c","#58abd2"];
const format=(name?:string)=>name?.replaceAll("_"," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())||"—";
const count=(value:number|{_all:number})=>typeof value==="number"?value:value._all;

export default function CrmOverview({data,onCreate,onLeads,onPipeline,onOpen}:{
  data:Summary; onCreate:(kind:string)=>void; onLeads:()=>void; onPipeline:()=>void; onOpen:(lead:Lead)=>void;
}){
  const sources=data.bySource??[];
  const statuses=data.byStatus??[];
  const total=sources.reduce((n,row)=>n+count(row._count),0);
  let offset=0;
  const stops=sources.map((row,i)=>{const start=offset;offset+=count(row._count)/total*100;return `${colors[i%colors.length]} ${start}% ${offset}%`});
  return <>
    <div className="eva-pipeline-metrics eva-overview-metrics">
      {([["Total Leads",data.leads,Users],["Quotations",data.quotations,FileText],["Orders",data.orders,ShoppingCart],["Open Follow-ups",data.tasks,ClipboardList]] as const).map(([label,n,Icon])=>
        <article key={label}><Icon size={27}/><div><strong>{n??0}</strong><span>{label}</span></div></article>)}
    </div>
    <div className="eva-overview-grid">
      <section className="eva-panel eva-overview-panel"><h2>Lead Sources</h2>
        <div className="eva-overview"><div className="eva-circle" style={{background:total?`conic-gradient(${stops.join(",")})`:"#e3edf8"}}><span>{data.leads??0}<small>Leads</small></span></div>
          <div>{sources.length?sources.map((row,i)=><p className="eva-source-row" key={row.source}><i style={{background:colors[i%colors.length]}}/>{format(row.source)} <b>{count(row._count)}</b></p>):<p>No leads recorded yet.</p>}</div>
        </div>
      </section>
      <section className="eva-panel eva-overview-panel"><div className="eva-cardhead"><h2>Sales Pipeline</h2><button onClick={onPipeline}>View pipeline <ArrowUpRight size={14}/></button></div>
        {!statuses.length&&<p>No pipeline activity yet.</p>}
        {statuses.map((row,i)=><div className="eva-overview-stage" key={row.status}><span>{format(row.status)}</span><b>{count(row._count)}</b><progress max={Math.max(data.leads??0,1)} value={count(row._count)} style={{accentColor:colors[i%colors.length]}}/></div>)}
      </section>
      <section className="eva-panel eva-overview-panel"><h2>Quick Actions</h2><div className="eva-overview-actions">
        {([["Lead","Add Lead",UserPlus],["Quotation","Create Quote",FileText],["Customer","Add Customer",Users],["Product","Add Product",Box]] as const).map(([kind,label,Icon])=>
          <button type="button" key={kind} onClick={()=>onCreate(kind)}><Icon size={24}/>{label}</button>)}
      </div></section>
    </div>
    <section className="eva-panel"><div className="eva-cardhead"><h2>Recent Leads & Inquiries</h2><button onClick={onLeads}>View All Leads <ArrowUpRight size={14}/></button></div>
      <div className="eva-tablewrap"><table><thead><tr><th>Company</th><th>Source</th><th>Requirement</th><th>Status</th><th>Date</th></tr></thead><tbody>
        {(data.latest??[]).map(lead=><tr key={lead.id}><td><button className="eva-leadlink" onClick={()=>onOpen(lead)}>{lead.company||lead.name||"Open lead"}</button></td><td>{format(lead.source)}</td><td>{lead.product||"—"}</td><td><span className="eva-pill">{format(lead.status)}</span></td><td>{lead.createdAt?new Date(lead.createdAt).toLocaleDateString("en-IN"):"—"}</td></tr>)}
      </tbody></table>{!data.latest?.length&&<div className="eva-empty">Your latest inquiries will appear here.</div>}</div>
    </section>
  </>;
}
