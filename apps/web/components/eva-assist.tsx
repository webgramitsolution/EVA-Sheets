"use client";

import { ChevronLeft, ChevronRight, FileText, Grid2X2, Headset, Layers, MessageCircle, Maximize2, Minimize2, Send, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { AssistReply } from "../lib/eva-assist-knowledge";
import type { AssistProduct } from "../lib/eva-assist-products";
import { MaterialArt } from "./material-art";
import "./eva-assist.css";

type Message = { role: "user" | "assistant"; text: string; link?: AssistReply["link"]; products?: AssistProduct[] };

const welcome = "Your product and solution advisor for EVA & Rubber Sheets. How can I help you today?";
const actions = [
  ["Product Inquiry", Layers],
  ["Get a Quote", FileText],
  ["Applications", Grid2X2],
  ["Technical Support", Headset],
] as const;

export default function EvaAssist() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const requestPending = useRef(false);

  function dismiss() {
    setOpen(false);
    launcher.current?.focus();
  }

  useEffect(() => {
    if (open) panel.current?.focus();
  }, [open]);
  useEffect(() => {
    const container = scroll.current;
    if (!container) return;
    const latest = messages[messages.length - 1]?.products?.length ? container.querySelector(".eva-chat-turn:last-child") : null;
    container.scrollTop = latest
      ? container.scrollTop + latest.getBoundingClientRect().top - container.getBoundingClientRect().top
      : container.scrollHeight;
  }, [messages, pending, open]);
  useEffect(() => {
    if (path?.startsWith("/admin")) dismiss();
  // Only navigation into the private admin area closes the public widget.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  async function send(text: string) {
    const body = text.trim();
    if (!body || requestPending.current) return;
    requestPending.current = true;
    setPending(true);
    setError("");
    setMessage("");
    setMessages(history=>[...history,{role:"user",text:body}]);
    try {
      const response = await fetch("/api/eva-assist",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:body}),signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Error("Eva Assist couldn’t connect. Please try again.");
      const reply: AssistReply & { products?: AssistProduct[] } = await response.json();
      setMessages(history=>[...history,{role:"assistant",text:reply.text,link:reply.link ?? (reply.quote ? {label:"Request a Quote",href:"/request-quote"} : undefined),products:reply.products}]);
    } catch {
      setMessages(history=>history.slice(0,-1));
      setMessage(current=>current || body);
      setError("Eva Assist couldn’t connect. You can resend your message.");
    } finally {
      requestPending.current=false;
      setPending(false);
    }
  }

  if (path?.startsWith("/admin")) return null;

  return <div className="eva-chat">
    <button ref={launcher} type="button" className="eva-chat-launch" aria-label={open?"Minimize Eva Assist":"Open Eva Assist"} aria-controls="eva-assist-panel" aria-expanded={open} onClick={()=>open?dismiss():setOpen(true)}>
      {open?<X size={24}/>:<MessageCircle size={24}/>}
    </button>
    {open&&<section ref={panel} tabIndex={-1} role="region" aria-label="Eva Assist" id="eva-assist-panel" className={"eva-chat-panel" + (expanded ? " expanded" : "")} onKeyDown={event=>{if(event.key==="Escape")dismiss()}}>
      <header className="eva-chat-head">
        <img className="eva-chat-avatar" src="/media/eva-assist-advisor.webp" alt="" width={40} height={40}/>
        <div className="eva-chat-heading"><strong>Eva Assist</strong><span>EVA Rubber Sheet Solutions</span></div>
        <button type="button" className="eva-chat-expand" aria-label={expanded?"Restore chat size":"Expand chat"} onClick={()=>setExpanded(!expanded)}>{expanded?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button>
        <button type="button" aria-label="Close chat" onClick={dismiss}><X size={19}/></button>
      </header>
      <div ref={scroll} className="eva-chat-scroll">
        <div className="eva-chat-intro"><div><strong>Hi! I’m Eva Assist.</strong><p>{welcome}</p></div></div>
        <div className="eva-chat-quick">{actions.map(([label,Icon])=>label==="Get a Quote"
          ? <Link key={label} href="/request-quote" onClick={dismiss}><Icon size={17}/>{label}</Link>
          : <button type="button" disabled={pending} key={label} onClick={()=>void send(label)}><Icon size={17}/>{label}</button>)}</div>
        <div className="eva-chat-history" role="log" aria-label="Conversation">
          {messages.map((item,index)=><div key={index} className="eva-chat-turn"><div className={"eva-chat-message "+item.role}><p>{item.text}</p>
            {item.link&&<Link href={item.link.href} onClick={dismiss}>{item.link.label} →</Link>}
          </div>{!!item.products?.length&&<EvaProductCarousel products={item.products} onNavigate={dismiss}/>}</div>)}
          {pending&&<p role="status" className="eva-chat-typing">Eva Assist is typing…</p>}
        </div>
      </div>
      <footer className="eva-chat-controls">
        {error&&<p role="alert" className="eva-chat-error">{error}</p>}
        <form className="eva-chat-compose" onSubmit={event=>{event.preventDefault();void send(message)}}>
          <input aria-label="Type a message" placeholder="Search products or ask a question…" maxLength={800} value={message} onChange={event=>setMessage(event.target.value)}/>
          <button className="eva-chat-send" type="submit" aria-label="Send message" disabled={pending||!message.trim()}><Send size={18}/></button>
        </form>
      </footer>
    </section>}
  </div>;
}

function EvaProductCarousel({products,onNavigate}:{products:AssistProduct[];onNavigate:()=>void}) {
  const rail = useRef<HTMLDivElement>(null);
  function move(direction: number) {
    const track = rail.current;
    const card = track?.firstElementChild;
    if (track && card) track.scrollBy({left:direction*(card.getBoundingClientRect().width+10)});
  }

  return <section className="eva-chat-products" aria-label="Catalogue results">
    <div className="eva-chat-products-head">
      <strong>Matching products</strong>
      {products.length>1&&<div>
        <button type="button" aria-label="Previous product" onClick={()=>move(-1)}><ChevronLeft size={18}/></button>
        <button type="button" aria-label="Next product" onClick={()=>move(1)}><ChevronRight size={18}/></button>
      </div>}
    </div>
    <div ref={rail} className="eva-chat-product-rail" tabIndex={0} aria-label="Scrollable product results">
      {products.map(product=><article className="eva-chat-product" key={product.slug}>
        {product.image
          ? <img src={product.image} alt={product.name} loading="lazy"/>
          : <MaterialArt variant={product.art} label={product.name}/>}
        <div className="eva-chat-product-copy">
          <strong>{product.name}</strong>
          {product.specs.length>0
            ? <dl>{product.specs.slice(0,3).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            : <p>{product.description}</p>}
        </div>
        <Link href={"/products/"+encodeURIComponent(product.slug)} onClick={onNavigate}>View Product</Link>
        <Link href={"/request-quote?product="+encodeURIComponent(product.name)} onClick={onNavigate}>Request Quote</Link>
      </article>)}
    </div>
  </section>;
}
