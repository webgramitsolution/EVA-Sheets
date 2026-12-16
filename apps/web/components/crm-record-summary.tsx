"use client";

import { Box, CalendarDays, CheckCircle2, ClipboardList, FileText, Layers, Users } from "lucide-react";

export type CrmRow = Record<string, any>;
const localDate = (value: string | Date) => new Intl.DateTimeFormat("en-CA",{
  timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit",
}).format(new Date(value));

export function taskStatus(row:CrmRow) {
  if(row.status==="DONE")return "Completed";
  if(row.status==="CANCELLED")return "Cancelled";
  if(!row.dueAt)return "Pending";
  const due=localDate(row.dueAt), today=localDate(new Date());
  if(due===today)return "Due Today";
  return due>today?"Upcoming":"Overdue";
}

export function crmStatus(module:string,row:CrmRow):string {
  if(module==="Follow-ups & Tasks")return taskStatus(row);
  if(module==="Products")return row.published?"Published":"Draft";
  if(module==="Team & Users")return row.active?"Active":"Inactive";
  return String(row.status??"");
}

export function CrmRecordSummary({module,rows,active,onChoose}:{
  module:string;rows:CrmRow[];active:string;onChoose:(status:string)=>void;
}){
  const counts=new Map<string,number>();
  rows.forEach(row=>{const status=crmStatus(module,row);if(status)counts.set(status,(counts.get(status)??0)+1)});
  const definitions:Record<string,{label:string;icon:typeof Box;statuses:string[]}>={
    "Leads & Inquiries":{label:"Total Leads",icon:ClipboardList,statuses:["NEW","CONTACTED","QUOTATION_SENT","WON"]},
    Quotations:{label:"Total Quotations",icon:FileText,statuses:["DRAFT","SENT","ACCEPTED","REJECTED"]},
    Customers:{label:"Total Customers",icon:Users,statuses:[]},
    Products:{label:"Total Products",icon:Box,statuses:["Published","Draft"]},
    "Follow-ups & Tasks":{label:"Total Follow-ups",icon:CalendarDays,statuses:["Due Today","Upcoming","Overdue","Completed","Pending"]},
    "Team & Users":{label:"Total Users",icon:Users,statuses:["Active","Inactive"]},
  };
  const info=definitions[module];
  if(!info)return null;
  const Icon=info.icon;
  const supplemental=module==="Products"?[{name:"Categories",amount:new Set(rows.map(x=>x.category?.name).filter(Boolean)).size}]:
    module==="Team & Users"?[{name:"Roles in use",amount:new Set(rows.map(x=>x.roleDefinitionId||x.role).filter(Boolean)).size}]:[];
  return <>
    <div className="eva-pipeline-metrics eva-record-metrics">
      <article><Icon size={26}/><div><strong>{rows.length}</strong><span>{info.label}</span></div></article>
      {info.statuses.map(status=><article key={status}><CheckCircle2 size={25}/><div><strong>{counts.get(status)??0}</strong><span>{displayStatus(status)}</span></div></article>)}
      {supplemental.map(item=><article key={item.name}><Layers size={25}/><div><strong>{item.amount}</strong><span>{item.name}</span></div></article>)}
    </div>
    {!!info.statuses.length&&<div className="eva-pipeline-views eva-record-status-tabs" aria-label={`${module} status filters`}>
      <button type="button" aria-pressed={!active} onClick={()=>onChoose("")}>All ({rows.length})</button>
      {info.statuses.map(status=><button type="button" key={status} aria-pressed={active===status} onClick={()=>onChoose(status)}>{displayStatus(status)} ({counts.get(status)??0})</button>)}
    </div>}
  </>;
}

export const displayStatus=(status:string)=>status.replaceAll("_"," ").replace(/\b[A-Z][A-Z]+\b/g,s=>s[0]+s.slice(1).toLowerCase());

export function FollowUpSchedule({rows,onCreate,onFilter}:{rows:CrmRow[];onCreate:()=>void;onFilter:(date:string)=>void}){
  const now=new Date();
  const today=localDate(now);
  const [year,month]=today.split("-").map(Number);
  const first=new Date(Date.UTC(year,month-1,1)).getUTCDay();
  const count=new Date(Date.UTC(year,month,0)).getUTCDate();
  const dueToday=rows.filter(row=>taskStatus(row)==="Due Today").sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));
  const scheduled=new Set(rows.filter(row=>row.dueAt).map(row=>localDate(row.dueAt)));
  return <div className="eva-followup schedule">
    <section className="eva-panel"><h3><CalendarDays size={18}/> Follow-up Calendar</h3><strong>{now.toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",month:"long",year:"numeric"})}</strong>
      <div className="eva-calendar-days">
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(day=><small key={day}>{day}</small>)}
        {Array.from({length:first},(_,i)=><span key={"empty-"+i}/>)}
        {Array.from({length:count},(_,i)=>{const date=`${year}-${String(month).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`;return <button type="button" key={date} className={date===today?"active":""} onClick={()=>onFilter(date)} aria-label={date}>{i+1}{scheduled.has(date)&&<i/>}</button>})}
      </div>
    </section>
    <section className="eva-panel"><h3><CheckCircle2 size={18}/> Today’s Follow-ups ({dueToday.length})</h3>
      {dueToday.length?dueToday.map(row=><div className="eva-schedule-item" key={row.id}><b>{row.title}</b><time>{new Date(row.dueAt).toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit"})}</time></div>):<p>No open follow-ups due today.</p>}
    </section>
    <section className="eva-panel"><h3><ClipboardList size={18}/> Create Follow-up</h3><p>Add a task with a due date and optional notes.</p><button className="eva-primary" onClick={onCreate}>Add Follow-up</button></section>
  </div>;
}

export function matchScheduleDay(row:CrmRow,day:string){return !day||!!row.dueAt&&localDate(row.dueAt)===day;}
