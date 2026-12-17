"use client";

import { ChevronLeft, ChevronRight, FileText, Grid2X2, Headset, Layers, Maximize2, Mic, Minimize2, Minus, Paperclip, Pause, Play, Send, Square, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Brand } from "./shell";
import { preferredVoice, recognitionSupport, voiceLanguage, type LocalRecognition } from "../lib/eva-assist-voice";
import type { AssistReply } from "../lib/eva-assist-knowledge";
import type { AssistProduct } from "../lib/eva-assist-products";
import { MaterialArt } from "./material-art";
import "./eva-assist.css";

type Message = { role: "user" | "assistant"; text: string; link?: AssistReply["link"]; products?: AssistProduct[] };
type Voice = "idle" | "preparing" | "listening" | "speaking" | "paused";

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
  const [voice, setVoice] = useState<Voice>("idle");
  const [muted, setMuted] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const recognizer = useRef<LocalRecognition|null>(null);
  const playback = useRef<SpeechSynthesisUtterance|null>(null);
  const voiceAttempt = useRef(0);
  const requestPending = useRef(false);

  function stopVoice() {
    voiceAttempt.current++;
    const active = recognizer.current;
    recognizer.current = null;
    if (active) active.abort();
    if (playback.current) window.speechSynthesis.cancel();
    playback.current = null;
    setVoice("idle");
  }

  function dismiss() {
    stopVoice();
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
  useEffect(() => () => {
    recognizer.current?.abort();
    if (playback.current) window.speechSynthesis.cancel();
  }, []);

  function speak(text: string) {
    if (muted) return;
    stopVoice();
    if (!("speechSynthesis" in window)) {
      setError("Audio playback is unavailable in this browser.");
      return;
    }
    const selected = preferredVoice(window.speechSynthesis.getVoices());
    if (!selected) {
      setError("No matching on-device voice is available. You can read the reply below.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selected;
    utterance.lang = selected.lang;
    utterance.rate = 0.96;
    utterance.onend = () => { if (playback.current===utterance) { playback.current=null; setVoice("idle"); } };
    utterance.onerror = () => {
      if (playback.current!==utterance) return;
      playback.current=null;
      setVoice("idle");
      setError("Audio playback failed. The text reply is still available.");
    };
    playback.current=utterance;
    setVoice("speaking");
    window.speechSynthesis.speak(utterance);
  }

  async function send(text: string, readAloud = false, attempt = voiceAttempt.current) {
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
      if (readAloud && attempt===voiceAttempt.current) speak(reply.text);
    } catch {
      setMessage(body);
      setError("Eva Assist couldn’t connect. You can resend your message.");
    } finally {
      requestPending.current=false;
      setPending(false);
    }
  }

  async function listen() {
    if (pending) return;
    stopVoice();
    setError("");
    const Recognition = recognitionSupport();
    if (!Recognition) {
      setError("This browser doesn’t support private, on-device voice recognition. You can type below.");
      return;
    }
    const attempt = voiceAttempt.current;
    const options = {langs:[voiceLanguage],processLocally:true as const};
    setVoice("preparing");
    try {
      const availability=await Recognition.available!(options);
      if (voiceAttempt.current!==attempt) return;
      if (availability==="downloadable" && !await Recognition.install!(options)) throw Error("The on-device language pack couldn’t be installed.");
      if (availability!=="available"&&availability!=="downloadable") throw Error("The on-device language pack isn’t ready. Try again or type your message.");
      if (voiceAttempt.current!==attempt) return;
      const session=new Recognition();
      session.processLocally=true;
      session.lang=voiceLanguage;
      recognizer.current=session;
      session.onresult=event=>{
        if (recognizer.current!==session) return;
        const transcript=event.results[0]?.[0]?.transcript?.trim().slice(0,800);
        if (transcript) void send(transcript,true,attempt);
      };
      session.onerror=event=>{
        if (recognizer.current!==session) return;
        if (event.error==="not-allowed"||event.error==="service-not-allowed") setError("Microphone access was denied. Allow it in your browser or type your message.");
        else setError("I couldn’t hear your message. Try the microphone again or type below.");
      };
      session.onend=()=>{
        if (recognizer.current!==session) return;
        recognizer.current=null;
        setVoice("idle");
      };
      session.start();
      setVoice("listening");
    } catch (failure) {
      if (attempt!==voiceAttempt.current) return;
      stopVoice();
      setError(failure instanceof Error ? failure.message : "Voice unavailable. Type your message below.");
    }
  }

  if (path?.startsWith("/admin")) return null;
  const voiceActive=voice==="listening" || voice==="preparing";
  const voiceText=voice==="listening"?"Listening…":voice==="preparing"?"Preparing microphone…":voice==="speaking"?"Speaking…":voice==="paused"?"Playback paused":pending?"Processing…":"Start Voice Conversation";

  return <div className="eva-chat">
    <button ref={launcher} type="button" className="eva-chat-launch" aria-label={open?"Minimize Eva Assist":"Open Eva Assist"} aria-controls="eva-assist-panel" aria-expanded={open} onClick={()=>open?dismiss():setOpen(true)}>
      {open?<X size={24}/>:<Headset size={26}/>}
    </button>
    {open&&<section ref={panel} tabIndex={-1} role="region" aria-label="Eva Assist" id="eva-assist-panel" className={"eva-chat-panel" + (expanded ? " expanded" : "")} onKeyDown={event=>{if(event.key==="Escape")dismiss()}}>
      <header className="eva-chat-head">
        <div><Brand/><p><i/> Eva Assist · Online</p></div>
        <button type="button" aria-label="Minimize chat" onClick={dismiss}><Minus size={19}/></button>
        <button type="button" className="eva-chat-expand" aria-label={expanded?"Restore chat size":"Expand chat"} onClick={()=>setExpanded(!expanded)}>{expanded?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button>
        <button type="button" aria-label="Close chat" onClick={dismiss}><X size={19}/></button>
      </header>
      <div ref={scroll} className="eva-chat-scroll">
        <div className="eva-chat-intro"><img src="/media/eva-assist-advisor.webp" alt="" width={88} height={88}/><div><strong>Hi! I’m Eva Assist.</strong><p>{welcome}</p></div></div>
        <div className="eva-chat-quick">{actions.map(([label,Icon])=>label==="Get a Quote"
          ? <Link key={label} href="/request-quote" onClick={dismiss}><Icon size={17}/>{label}</Link>
          : <button type="button" disabled={pending} key={label} onClick={()=>void send(label)}><Icon size={17}/>{label}</button>)}</div>
        <div className="eva-chat-history" role="log" aria-label="Conversation">
          {messages.map((item,index)=><div key={index} className="eva-chat-turn"><div className={"eva-chat-message "+item.role}><p>{item.text}</p>
            {item.link&&<Link href={item.link.href}>{item.link.label} →</Link>}
            {item.role==="assistant"&&<button type="button" onClick={()=>speak(item.text)} disabled={muted} aria-label="Play response audio"><Volume2 size={15}/></button>}
          </div>{!!item.products?.length&&<EvaProductCarousel products={item.products} onNavigate={dismiss}/>}</div>)}
          {pending&&<p role="status" className="eva-chat-typing">Eva Assist is typing…</p>}
        </div>
      </div>
      <footer className="eva-chat-controls">
        {error&&<p role="alert" className="eva-chat-error">{error}</p>}
        <div className="eva-chat-voice">
          <button type="button" className="eva-chat-talk" disabled={pending} onClick={()=>voiceActive?stopVoice():void listen()}>
            <span className={"eva-chat-wave"+(voice==="listening"?" active":"")} aria-hidden="true">{[8,14,21,11,18,9,15].map((height,index)=><i key={index} style={{height,animationDelay:index*65+"ms"}}/>)}</span>
            <span role="status">{voiceText}</span>{voiceActive?<Square size={18}/>:<Mic size={22}/>}
          </button>
          {(voice==="speaking"||voice==="paused")&&<>
            <button type="button" aria-label={voice==="paused"?"Resume audio":"Pause audio"} onClick={()=>{if(voice==="paused"){window.speechSynthesis.resume();setVoice("speaking")}else{window.speechSynthesis.pause();setVoice("paused")}}}>{voice==="paused"?<Play size={17}/>:<Pause size={17}/>}</button>
            <button type="button" aria-label="Stop audio" onClick={stopVoice}><Square size={16}/></button>
          </>}
          <button type="button" aria-label={muted?"Unmute audio":"Mute audio"} aria-pressed={muted} onClick={()=>{if(!muted)stopVoice();setMuted(!muted)}}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>
        </div>
        <form className="eva-chat-compose" onSubmit={event=>{event.preventDefault();void send(message)}}>
          <input aria-label="Type a message" placeholder="Type a message…" maxLength={800} value={message} onChange={event=>setMessage(event.target.value)}/>
          <Link href="/request-quote" onClick={dismiss} aria-label="Open the quote form to attach a specification"><Paperclip size={19}/></Link>
          <button type="button" aria-label={voiceActive?"Stop microphone":"Start microphone"} disabled={pending} onClick={()=>voiceActive?stopVoice():void listen()}><Mic size={19}/></button>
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
