"use client";
import React,{useEffect,useRef,useState} from "react";
import { BarChart3, Box, CalendarCheck, ClipboardList, Eye, EyeOff, FileText, Gauge, Layers, Mail, Settings, ShieldCheck, ShoppingCart, SquareKanban, Users, Globe2 } from "lucide-react";
import SalesPipeline,{ stages } from "../../components/sales-pipeline";
import CrmOverview from "../../components/crm-overview";
import { CrmRecordSummary, FollowUpSchedule, crmStatus, displayStatus, matchScheduleDay } from "../../components/crm-record-summary";
import { CrmRecordDetail } from "../../components/crm-record-detail";
import "./admin.css";
import QuotationBuilder from "../../components/quotation-builder";
import { productPriceLabel } from "../../lib/product-price";
import ProductEditor from "../../components/product-editor";
import RoleManager from "../../components/role-manager";
import ReportDashboard from "../../components/report-dashboard";
import OrderManager from "../../components/order-manager";
import CommunicationManager from "../../components/communication-manager";
import SettingsManager from "../../components/settings-manager";
const configuredApi = process.env.NEXT_PUBLIC_API_URL?.trim();
const productionApi = "https://api-evasheet.webgramitsolution.com";
const API = process.env.NODE_ENV === "production"
  ? configuredApi?.startsWith("https://") && !/^https:\/\/(localhost|127(?:\.\d+){3}|\[::1\])(?=[:/]|$)/i.test(configuredApi)
    ? configuredApi.replace(/\/+$/, "")
    : productionApi
  : configuredApi?.replace(/\/+$/, "") || "http://localhost:4000";
type Row=Record<string,any>;
const tabs=["Dashboard","Leads & Inquiries","Quotations","Orders","Customers","Products","Follow-ups & Tasks","Email & WhatsApp","Reports & Analytics","Team & Users","Roles & Permissions","Website CMS","Settings"];
const endpoints:Record<string,string>={"Dashboard":"dashboard","Leads & Inquiries":"leads","Quotations":"quotations","Orders":"orders","Customers":"customers","Products":"products","Follow-ups & Tasks":"tasks","Email & WhatsApp":"communications","Reports & Analytics":"reports","Team & Users":"users","Roles & Permissions":"roles","Website CMS":"cms","Settings":"settings"};
const icons=[Gauge,ClipboardList,FileText,ShoppingCart,Users,Box,CalendarCheck,Mail,BarChart3,Users,ShieldCheck,Globe2,Settings];
async function api(path:string,options:RequestInit={}){const r=await fetch(API+path,{credentials:"include",...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});if(r.status===204)return null;const text=await r.text();let d;try{d=JSON.parse(text)}catch{throw Error(r.status===429?"Too many requests. Please wait and try again.":"The CRM server returned an incomplete response. Please refresh and try again.")}if(!r.ok)throw Error(d?.error||"Request failed");return d}
const show=(v:any)=>v===undefined||v===null?"—":String(v);
export default function AdminPage(){
const[user,setUser]=useState<Row|null>(null),[ready,setReady]=useState(false),[tab,setTab]=useState("Dashboard"),[data,setData]=useState<any>(null),[error,setError]=useState(""),[search,setSearch]=useState(""),[modal,setModal]=useState(""),[selected,setSelected]=useState<Row|null>(null),[saving,setSaving]=useState(false),[leadDetail,setLeadDetail]=useState<Row|null>(null),[attached,setAttached]=useState<Row[]>([]);
useEffect(()=>{api("/api/auth/me").then(r=>setUser(r.user)).catch(()=>{}).finally(()=>setReady(true))},[]);
const [showPassword,setShowPassword]=useState(false);
const requestVersion=useRef(0);
const [leadView,setLeadView]=useState<"inquiries"|"pipeline">("inquiries");
const showPipeline=tab==="Leads & Inquiries"&&leadView==="pipeline";
const [recordFilter,setRecordFilter]=useState(""),[page,setPage]=useState(1);
const [recordDetail,setRecordDetail]=useState<Row|null>(null),[scheduledDay,setScheduledDay]=useState("");
useEffect(()=>{if(user)void load();return()=>{requestVersion.current++}},[tab,user]);
async function load(){
 const version=++requestVersion.current;
 setError("");
 try{
  const result=await api("/api/admin/"+endpoints[tab]);
  if(version===requestVersion.current)setData(result);
 }catch(e){if(version===requestVersion.current)setError(String(e))}
}
function selectTab(next:string){if(next!==tab){requestVersion.current++;setModal("");setSelected(null);setError("");setData(null);setSearch("");setRecordFilter("");setPage(1);setLeadDetail(null);setRecordDetail(null);setScheduledDay("");setLeadView("inquiries");setTab(next)}}
async function login(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setSaving(true);setError("");try{const body=Object.fromEntries(new FormData(e.currentTarget));const r=await api("/api/auth/login",{method:"POST",body:JSON.stringify(body)});setUser(r.user);setShowPassword(false)}catch(e){setError(e instanceof TypeError ? "Could not reach the CRM. Please refresh and try again." : String(e))}finally{setSaving(false)}}
async function logout(){await api("/api/auth/logout",{method:"POST"});setUser(null)}
async function editLead(row:Row,status:string){
 let lossReason:string|undefined;
 if(status==="LOST"){lossReason=prompt("Record the reason for losing this opportunity")?.trim();if(!lossReason)return}
 try{
  await api("/api/admin/leads/"+row.id,{method:"PATCH",body:JSON.stringify({status,lossReason})});
  setLeadDetail(previous=>previous?.id===row.id?{...previous,status}:previous);
  await load();
 }catch(e){setError(String(e))}
}
async function create(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setSaving(true);setError("");const d=Object.fromEntries(new FormData(e.currentTarget));let path="",body:Row=d,method="POST";try{
if(modal==="Lead"){path="/api/admin/leads";body={...d,email:d.email||undefined,source:"MANUAL"}}
if(modal==="Customer"){path="/api/admin/customers";body={...d,email:d.email||undefined}}
if(modal==="Task"){path="/api/admin/tasks";body={title:d.title,description:d.description,dueAt:d.dueAt?new Date(String(d.dueAt)).toISOString():undefined,leadId:selected?.id||undefined}}
if(modal==="Product"){path="/api/admin/products";body={...d,published:d.published==="on"}}
if(modal==="Edit Product"){path="/api/admin/products/"+selected?.id;method="PUT";body={...d,published:d.published==="on"}}
if(modal==="User"){path="/api/admin/users"}
if(modal==="Quotation"){path="/api/admin/quotations";body={leadId:d.leadId||undefined,customerId:d.customerId||undefined,taxRate:Number(d.taxRate||0),shipping:Number(d.shipping||0),items:[{description:d.description,quantity:Number(d.quantity),unit:d.unit||"sheet",unitPrice:Number(d.unitPrice),discount:Number(d.discount||0)}]}}
await api(path,{method,body:JSON.stringify(body)});setModal("");setSelected(null);await load()}catch(e){setError(String(e))}finally{setSaving(false)}}
async function viewLead(row:Row){setLeadDetail(row);setAttached([]);if(row.rfqId){try{setAttached(await api("/api/admin/rfq/"+row.rfqId+"/attachments"))}catch(e){setError(String(e))}}}
function open(m:string,r:Row|null=null){setModal(m);setSelected(r);setError("")}
const records:Row[]=Array.isArray(data)?data:[];
const filterValue=(row:Row)=>crmStatus(tab,row);
const filterOptions=[...new Set(records.map(filterValue).filter(Boolean))];
const rows=records.filter(row=>(!recordFilter||filterValue(row)===recordFilter)&&matchScheduleDay(row,scheduledDay)&&JSON.stringify(row).toLowerCase().includes(search.trim().toLowerCase()));
const pageCount=Math.max(1,Math.ceil(rows.length/8));
const currentPage=Math.min(page,pageCount);
const pageRows=rows.slice((currentPage-1)*8,currentPage*8);
const detail=recordDetail&&records.find(row=>row.id===recordDetail.id);
const inlineEditor=["Quotation","Customer Quotation","Product","Edit Product"].includes(modal);
function field(name:string,key:string,value="",type="text",required=true){return <label className="eva-field">{name}<input name={key} type={type} required={required} defaultValue={value} placeholder={name}/></label>}
function actionButton(label:string,cb:()=>void){return <button className="eva-action" onClick={cb}>{label}</button>}
if(!ready)return <div className="eva-wait">Loading…</div>;
if(!user)return <div className="eva-login"><div className="eva-login-layout"><form className="eva-loginbox" onSubmit={login}><div className="eva-brand">◩ EVA <b>Rubber</b><small>SHEET SOLUTIONS</small></div><h1>Welcome back</h1>{field("Email address","email","","email")}<label className="eva-field eva-login-password">Password<span className="eva-password-input">
<input name="password" type={showPassword?"text":"password"} autoComplete="current-password" placeholder="Password" required/>
<button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(visible=>!visible)}>
{showPassword?<EyeOff size={19} aria-hidden="true"/>:<Eye size={19} aria-hidden="true"/>}
</button>
</span></label>{error&&<div className="eva-error">{error}</div>}<button className="eva-primary" disabled={saving}>{saving?"Signing in…":"Sign in to CRM →"}</button></form><div className="eva-login-photo"><img src="/media/factory.webp" alt="Industrial manufacturing facility"/></div></div></div>;
const ActiveIcon=icons[tabs.indexOf(tab)]??Gauge;
return <div className="eva-crm"><aside className="eva-sidebar" aria-label="CRM sidebar"><button type="button" className="eva-brand eva-admin-home" aria-label="EVA Rubber CRM Dashboard" onClick={()=>selectTab("Dashboard")}><span className="eva-brandmark" aria-hidden="true"/><span>EVA <b>Rubber</b><small>SHEET SOLUTIONS</small></span></button><nav tabIndex={0} aria-label="CRM modules">{tabs.map((s,i)=>{const Icon=icons[i];return <button className={tab===s?"active":""} aria-current={tab===s?"page":undefined} key={s} onClick={()=>selectTab(s)}><Icon size={18}/>{s}</button>})}</nav><div className="eva-bottom"><button type="button" onClick={logout}>↪ Sign out</button></div></aside><main className="eva-main" tabIndex={0} aria-label="CRM workspace"><div hidden={inlineEditor}><header className="eva-header"><div className="eva-heading"><ActiveIcon size={25} aria-hidden="true"/><div><h1>{tab==="Dashboard"?"Welcome, "+user.name:tab}</h1>{tab==="Dashboard"&&<p>Manage leads, quotations, customers and orders.</p>}</div></div><div className="eva-toolbar"><span className="eva-connected">● CRM Connected</span><button onClick={load}>↻ Refresh</button><button className="eva-primary" onClick={()=>open("Lead")}>+ Add Lead</button><span className="eva-profile">{user.name?.[0]||"A"}</span> {user.name}</div></header>{error&&<div className="eva-error">{error}</div>}
{tab==="Dashboard"&&data&&<CrmOverview data={data} onCreate={open} onLeads={()=>selectTab("Leads & Inquiries")} onPipeline={()=>{selectTab("Leads & Inquiries");setLeadView("pipeline")}} onOpen={viewLead}/>}
{tab==="Leads & Inquiries"&&<div className="eva-lead-view" role="group" aria-label="Lead views">
  <button type="button" className="eva-action" aria-pressed={!showPipeline} onClick={()=>setLeadView("inquiries")}><ClipboardList size={16}/> Inquiries</button>
  <button type="button" className="eva-action" aria-pressed={showPipeline} onClick={()=>setLeadView("pipeline")}><SquareKanban size={16}/> Sales Pipeline</button>
 </div>}
{showPipeline&&Array.isArray(data)&&<SalesPipeline leads={data} onOpen={viewLead} onMove={editLead} onAdd={()=>open("Lead")}/>}
{tab==="Settings"&&<SettingsManager data={data} api={api} reload={load}/>}
{tab==="Email & WhatsApp"&&<CommunicationManager data={data} api={api} reload={load}/>}
{tab==="Orders"&&<OrderManager data={data} api={api} reload={load}/>}
{tab==="Roles & Permissions"&&<RoleManager api={api}/>}
{tab==="Reports & Analytics"&&data&&<ReportDashboard report={data}/>}
{!showPipeline&&Array.isArray(data)&&<CrmRecordSummary module={tab} rows={records} active={recordFilter} onChoose={status=>{setRecordFilter(status);setPage(1);setScheduledDay("")}}/>}
<div className={detail?"eva-record-layout":"eva-record-layout single"}>
{!showPipeline&&!["Dashboard","Reports & Analytics","Roles & Permissions","Orders","Email & WhatsApp","Settings"].includes(tab)&&<section className="eva-panel"><div className="eva-panelhead"><div><h2>{tab}</h2><p>Records and operations</p></div><div className="eva-filters"><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search records…" aria-label="Search records"/>{filterOptions.length>0&&<select aria-label="Filter records by status" value={recordFilter} onChange={e=>{setRecordFilter(e.target.value);setPage(1)}}><option value="">All statuses</option>{filterOptions.map(status=><option key={status}>{displayStatus(status)}</option>)}</select>}{({"Leads & Inquiries":"Lead","Quotations":"Quotation","Customers":"Customer","Products":"Product","Follow-ups & Tasks":"Task","Team & Users":"User"} as Record<string,string>)[tab]&&<button className="eva-primary" onClick={()=>open(({"Leads & Inquiries":"Lead","Quotations":"Quotation","Customers":"Customer","Products":"Product","Follow-ups & Tasks":"Task","Team & Users":"User"} as Record<string,string>)[tab])}>+ Add New</button>}</div></div><div className="eva-tablewrap"><table><thead><tr>{({"Leads & Inquiries":["Company","Contact","Product","Source","Status","Update"],"Quotations":["Reference","Customer","Total","Status","Actions"],"Orders":["Order","Value","Status","Created"],"Customers":["Company","Contact","Email","Phone"],"Products":["Product","SKU","Category","Price","Status","Action"],"Follow-ups & Tasks":["Task","Due Date","Status","Action"],"Team & Users":["Name","Email","Role","Active"],"Website CMS":["Section","Content","Updated"]} as Record<string,string[]>)[tab].map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{pageRows.map(r=><tr key={r.id}>{tab==="Leads & Inquiries"?<><td><button className="eva-leadlink" onClick={()=>viewLead(r)}>{r.company}</button><small>{r.reference}</small></td><td>{r.name}<small>{r.email}</small></td><td>{r.product}</td><td>{r.source}</td><td><span className="eva-pill">{r.status}</span></td><td><select value={r.status} onChange={e=>void editLead(r,e.target.value)}>{stages.map(s=><option value={s} key={s}>{s}</option>)}</select></td></>:tab==="Quotations"?<><td><button className="eva-leadlink" onClick={()=>setRecordDetail(r)}>{r.number}</button></td><td>{r.customer?.company||r.lead?.company||"—"}</td><td>₹{show(r.total)}</td><td>{r.status}</td><td>{actionButton("PDF ↗",()=>window.open(API+"/api/admin/quotations/"+r.id+"/pdf","_blank"))}{actionButton("Manage",()=>open("Quotation Actions",r))}</td></>:tab==="Orders"?<><td>{r.number}</td><td>₹{show(r.total)}</td><td>{r.status}</td><td>{new Date(r.createdAt).toLocaleDateString("en-IN")}</td></>:tab==="Customers"?<><td><button className="eva-leadlink" onClick={()=>setRecordDetail(r)}>{r.company}</button></td><td>{r.contactName}</td><td>{r.email}</td><td>{r.phone}</td></>:tab==="Products"?<><td><button className="eva-leadlink" onClick={()=>setRecordDetail(r)}>{r.name}</button></td><td>{r.sku}</td><td>{r.category?.name}</td><td>{productPriceLabel(r.price)}</td><td>{r.published?"Published":"Draft"}</td><td>{actionButton("Edit",()=>open("Edit Product",r))}</td></>:tab==="Follow-ups & Tasks"?<><td>{r.title}</td><td>{r.dueAt?new Date(r.dueAt).toLocaleString("en-IN"):"—"}</td><td><span className="eva-pill">{filterValue(r)}</span></td><td>{actionButton(r.status==="OPEN"?"Complete":"Reopen",async()=>{await api("/api/admin/tasks/"+r.id,{method:"PATCH",body:JSON.stringify({status:r.status==="OPEN"?"DONE":"OPEN"})});await load()})}</td></>:tab==="Team & Users"?<><td>{r.name}</td><td>{r.email}</td><td>{r.role}</td><td>{r.active?"Active":"Inactive"}</td></>:<><td>{r.key}</td><td>{JSON.stringify(r.value).slice(0,100)}</td><td>{new Date(r.updatedAt).toLocaleDateString("en-IN")}</td></>}</tr>)}</tbody></table>{rows.length===0&&<div className="eva-empty">{data?"No matching records.":error?"Could not load records. Use Refresh to try again.":"Loading records…"}</div>}</div>{rows.length>0&&<div className="eva-record-pagination"><span>Showing {(currentPage-1)*8+1}–{Math.min(currentPage*8,rows.length)} of {rows.length}</span><button disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}>Previous</button><span>Page {currentPage} of {pageCount}</span><button disabled={currentPage===pageCount} onClick={()=>setPage(currentPage+1)}>Next</button></div>}</section>}
{detail&&<CrmRecordDetail module={tab} row={detail} apiBase={API} onClose={()=>setRecordDetail(null)} onEdit={()=>open(tab==="Products"?"Edit Product":"Quotation Actions",detail)} onCreateQuote={()=>open("Customer Quotation",detail)}/>}</div>
{tab==="Follow-ups & Tasks"&&Array.isArray(data)&&<><FollowUpSchedule rows={records} onCreate={()=>open("Task")} onFilter={date=>{setScheduledDay(date);setPage(1);setRecordFilter("")}}/>{scheduledDay&&<button className="eva-action" onClick={()=>setScheduledDay("")}>Clear date filter ({scheduledDay})</button>}</>}
{leadDetail&&<aside className="eva-leadpanel"><header><div><span>LEAD DETAILS</span><h2>{leadDetail.company}</h2><p>{leadDetail.reference}</p></div><button onClick={()=>setLeadDetail(null)} aria-label="Close details">×</button></header><div className="eva-detailpills"><span>{leadDetail.status}</span><span>{leadDetail.source}</span></div><div className="eva-detailtabs"><b>Overview</b><b>RFQ Files</b></div><dl>{[["Contact Person",leadDetail.name],["Email",leadDetail.email],["Phone",leadDetail.phone],["Product / Requirement",leadDetail.product],["Quantity",leadDetail.quantity],["Industry",leadDetail.rfq?.industry],["Location",leadDetail.rfq?.city],["Specifications",leadDetail.rfq?.message]].map(([key,val])=><div key={String(key)}><dt>{key}</dt><dd>{val||"Not provided"}</dd></div>)}</dl><section><h3>Uploaded Specifications</h3>{attached.length?attached.map(f=><a key={f.id} href={API+"/api/admin/rfq/attachments/"+f.id+"/download"} target="_blank" rel="noopener noreferrer">↓ {f.filename} ({Math.ceil(f.byteSize/1024)} KB)</a>):<p>No files attached to this RFQ.</p>}</section><div className="eva-detailbuttons"><button onClick={()=>{setLeadDetail(null);open("Quotation",leadDetail)}}>+ Create Quotation</button><button onClick={()=>{setLeadDetail(null);open("Task",leadDetail)}}>+ Add Follow-up</button></div></aside>}</div>{inlineEditor&&<div className="eva-inline-editor">{modal==="Quotation"||modal==="Customer Quotation"?<QuotationBuilder api={api} initialLeadId={modal==="Quotation"?selected?.id:undefined} initialCustomerId={modal==="Customer Quotation"?selected?.id:undefined} close={()=>setModal("")} saved={()=>{void load()}}/>:<ProductEditor api={api} item={selected?.id&&selected?.name&&selected?.slug?selected as {id:string;name:string;slug:string}:null} close={()=>setModal("")} saved={()=>{void load()}}/>}</div>}</main>{modal&&!inlineEditor&&<div className="eva-overlay"><div className="eva-dialog"><header><h2>{modal}</h2><button onClick={()=>setModal("")}>✕</button></header>{modal==="Quotation Actions"&&selected?<div className="eva-dialogbody"><p>{selected.number} · ₹{selected.total}</p><div className="eva-formgrid"><button type="button" disabled={saving||!(selected.customer?.email||selected.lead?.email)} onClick={async()=>{
  const recipient=selected.customer?.email||selected.lead?.email;
  if(!recipient||!confirm("Send this quotation PDF to "+recipient+"?"))return;
  setSaving(true);setError("");
  try{await api("/api/admin/quotations/"+selected.id+"/send",{method:"POST"});setModal("");await load()}
  catch(e){setError(String(e))}
  finally{setSaving(false)}
}}>Send PDF to Customer</button><button onClick={()=>window.open(API+"/api/admin/quotations/"+selected.id+"/pdf","_blank")}>PDF Preview</button>{["DRAFT","SENT","ACCEPTED","REJECTED"].map(s=><button key={s} onClick={async()=>{try{await api("/api/admin/quotations/"+selected.id+"/status",{method:"PATCH",body:JSON.stringify({status:s})});setModal("");await load()}catch(e){setError(String(e))}}}>{s}</button>)}<button onClick={async()=>{try{await api("/api/admin/quotations/"+selected.id+"/convert",{method:"POST"});setModal("");await load()}catch(e){setError(String(e))}}}>Convert to Order</button></div></div>:<form className="eva-dialogbody" onSubmit={create}><div className="eva-formgrid">{modal==="Lead"&&<>{field("Company","company")}{field("Contact","name")}{field("Email","email","","email",false)}{field("Phone","phone","", "text",false)}{field("Product","product","", "text",false)}</>}{modal==="Customer"&&<>{field("Company","company")}{field("Contact","contactName")}{field("Email","email","","email",false)}{field("Phone","phone","","text",false)}</>}{modal==="Task"&&<>{field("Task","title")}{field("Description","description","","text",false)}{field("Due date and time","dueAt","","datetime-local",false)}</>}{["Product","Edit Product"].includes(modal)&&<>{field("Name","name",selected?.name)}{field("Slug","slug",selected?.slug)}{field("SKU","sku",selected?.sku,"text",false)}{field("Description","description",selected?.description,"text",false)}<label className="eva-field">Publish <input type="checkbox" name="published" defaultChecked={selected?.published}/></label></>}{modal==="User"&&<><p className="eva-fieldhint">For owner handover, use the owner’s email and let them enter their own password. Select Super Admin only for the owner or an authorized administrator.</p>{field("Name","name")}{field("Email","email","","email")}{field("Password (12+ chars)","password","","password")}<label className="eva-field">Role<select name="role">{["SALES","SALES_MANAGER","PRODUCT_MANAGER","VIEWER","SUPER_ADMIN"].map(s=><option key={s}>{s}</option>)}</select></label></>}{modal==="Quotation"&&<>{field("Line Description","description")}{field("Quantity","quantity","1","number")}{field("Unit","unit","sheets")}{field("Unit Price","unitPrice","0","number")}{field("Discount","discount","0","number",false)}{field("GST %","taxRate","0","number",false)}{field("Lead ID (optional)","leadId","","text",false)}{field("Customer ID (optional)","customerId","","text",false)}</>}</div>{error&&<div className="eva-error">{error}</div>}<button className="eva-primary" disabled={saving}>{saving?"Saving…":"Save Changes"}</button></form>}</div></div>}</div>}
