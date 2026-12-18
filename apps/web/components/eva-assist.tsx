"use client";

import { ChevronLeft, ChevronRight, FileText, Grid2X2, Headset, Layers, MessageCircle, Maximize2, Minimize2, Send, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { AssistReply } from "../lib/eva-assist-knowledge";
import type { AssistProduct } from "../lib/eva-assist-products";
import { inquiryApiOrigin } from "../lib/inquiry-api";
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
  const [quote, setQuote] = useState<string | null>(null);
  const quoteForm = useRef<HTMLFormElement>(null);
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
  useEffect(() => {
    if (open && quote !== null) {
      quoteForm.current?.scrollIntoView({block:"nearest"});
      quoteForm.current?.querySelector("input")?.focus({preventScroll:true});
    }
  }, [open, quote]);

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
          ? <button type="button" key={label} onClick={()=>setQuote("")}><Icon size={17}/>{label}</button>
          : <button type="button" disabled={pending} key={label} onClick={()=>void send(label)}><Icon size={17}/>{label}</button>)}</div>
        <div className="eva-chat-history" role="log" aria-label="Conversation">
          {messages.map((item,index)=><div key={index} className="eva-chat-turn"><div className={"eva-chat-message "+item.role}><p>{item.text}</p>
            {item.link&&(item.link.href==="/request-quote"
              ? <button className="eva-chat-inline-quote" type="button" onClick={()=>setQuote("")}>{item.link.label} →</button>
              : <Link href={item.link.href} onClick={dismiss}>{item.link.label} →</Link>)}
          </div>{!!item.products?.length&&<EvaProductCarousel products={item.products} onNavigate={dismiss} onQuote={setQuote}/>}</div>)}
          {pending&&<p role="status" className="eva-chat-typing">Eva Assist is typing…</p>}
        </div>
        {quote!==null&&<EvaQuoteForm key={quote} product={quote} formRef={quoteForm} onClose={()=>setQuote(null)}/>}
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

function EvaProductCarousel({products,onNavigate,onQuote}:{products:AssistProduct[];onNavigate:()=>void;onQuote:(product:string)=>void}) {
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
        <button type="button" onClick={()=>onQuote(product.name)}>Request Quote</button>
      </article>)}
    </div>
  </section>;
}

function EvaQuoteForm({product,formRef,onClose}:{product:string;formRef:React.Ref<HTMLFormElement>;onClose:()=>void}) {
  const sending = useRef(false);
  const [pending,setPending] = useState(false);
  const [error,setError] = useState("");
  const [result,setResult] = useState<{reference:string; confirmationEmail?:string} | null>(null);

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const requirement = String(form.get("requirement") ?? "").trim();
    if (name.length < 2 || requirement.length < 2 || phone.replace(/\D/g,"").length < 8) {
      setError("Enter your name, a valid phone number and your requirement.");
      return;
    }
    sending.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch(inquiryApiOrigin+"/api/rfq",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name,email,phone,company:"Not specified",product:product || requirement.slice(0,200).trim(),quantity:"To be confirmed",message:requirement}),
        signal:AbortSignal.timeout(45000),
      });
      const reply = await response.json();
      if (!response.ok || typeof reply.reference !== "string") throw Error("Enquiry unavailable");
      setResult(reply);
    } catch {
      setError("We couldn’t confirm your submission. Please try again in a moment.");
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return <form ref={formRef} className="eva-chat-rfq" onSubmit={submit}>
    <header><strong>Request a Quote</strong><button type="button" onClick={onClose} disabled={pending} aria-label="Close quote form"><X size={17}/></button></header>
    {result ? <p role="status">Thanks! Our team will contact you soon. Reference <strong>{result.reference}</strong>. {result.confirmationEmail==="sent" ? "We sent a confirmation to your email." : "Your enquiry was saved, but we couldn’t confirm email delivery."}</p> : <>
      <label>Name<input name="name" autoComplete="name" required minLength={2} maxLength={120}/></label>
      <label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength={40}/></label>
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={200}/></label>
      <label>What do you need?<textarea name="requirement" defaultValue={product} required minLength={2} maxLength={3000} rows={3} placeholder="Product, size or quantity"/></label>
      <label className="eva-chat-consent"><input type="checkbox" required/> I agree to be contacted about this enquiry.</label>
      {error&&<p role="alert" className="eva-chat-error">{error}</p>}
      <button className="eva-chat-rfq-submit" type="submit" disabled={pending}>{pending?"Sending…":"Submit enquiry"}</button>
    </>}
  </form>;
}
