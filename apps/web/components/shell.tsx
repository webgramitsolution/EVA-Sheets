"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {ArrowRight,ArrowUpRight,ChevronDown,ChevronRight,Factory,FileText,House,Layers,Mail,Phone,MapPin,Menu,ShieldCheck,UsersRound,X,MessageCircle,Linkedin,Youtube,Instagram} from "lucide-react";
import {useEffect,useRef,useState} from "react";
import { companyPhone, companyPhoneHref, companyEmail, companyEmailHref, whatsappInquiry } from "../lib/company-contact";
const links:[string,string][]=[["Home","/"],["About Us","/about"],["Products","/products"],["Industries","/industries"],["Quality","/quality"],["Resources","/resources"],["Contact Us","/contact"]];
export function Brand(){return <Link className="ev-brand" href="/" aria-label="EVA Rubber Sheet Solutions homepage"><span className="ev-brandicon"><i/><i/></span><span className="ev-brandwords">EVA Rubber<small>SHEET SOLUTIONS</small></span></Link>}
const productLinks = [
  ["All Products", "/products"],
  ["EVA Sheets", "/products/eva-sheets"],
  ["Rubber Sheets", "/products/rubber-sheets"],
];

const mobileIcons = [House, UsersRound, Layers, Factory, ShieldCheck, FileText, Phone];

export function Header() {
  const path = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const selected = (href: string) => path === href || (href !== "/" && path?.startsWith(href + "/"));
  const closeMenu = () => drawer.current?.close();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 801px)");
    const closeOnDesktop = () => { if (desktop.matches) drawer.current?.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return <>
    <div className="ev-top"><div className="ev-container ev-toprow"><span>Industrial EVA &amp; Rubber Sheet Solutions · B2B Supply Enquiries</span><div><a href="mailto:info@webgramitsolution.com"><Mail size={14}/> info@webgramitsolution.com</a><span className="ev-social" aria-label="Social links pending verification"><Linkedin size={15}/><Youtube size={15}/><Instagram size={15}/></span></div></div></div>
    <header className="ev-header">
      <div className="ev-container ev-headerrow">
        <Brand/>
        <nav className="ev-nav" aria-label="Main navigation">
          {links.map(([label,href])=><div className="ev-navitem" key={href}>
            <Link className={selected(href)?"selected":""} href={href}>{label}{label==="Products"&&<ChevronDown size={12}/>}</Link>
            {label==="Products"&&<div className="ev-dropdown">{productLinks.map(([name,url])=><Link key={url} href={url}>{name}</Link>)}</div>}
          </div>)}
        </nav>
        <Link href="/request-quote" className="ev-button ev-btnblue ev-headercta">Request a Quote <ArrowUpRight size={15}/></Link>
        <button ref={trigger} type="button" className="ev-mobilemenu" aria-label="Open navigation menu" aria-controls="ev-mobile-navigation" aria-expanded={open} onClick={()=>{
          drawer.current?.showModal();
          setOpen(true);
        }}><Menu size={23} aria-hidden="true"/></button>
      </div>
      <dialog ref={drawer} id="ev-mobile-navigation" className="ev-mobile-drawer" aria-label="Site menu"
        onClose={()=>{setOpen(false);if(!window.matchMedia("(min-width: 801px)").matches)trigger.current?.focus()}}
        onClick={event=>{if(event.target===event.currentTarget){
          const box=event.currentTarget.getBoundingClientRect();
          if(event.clientX>box.right||event.clientX<box.left||event.clientY>box.bottom||event.clientY<box.top)closeMenu();
        }}}>
        <div className="ev-mobile-drawer-inner">
          <div className="ev-mobile-drawer-hero">
            <div className="ev-mobile-drawer-head">
              <div onClick={closeMenu}><Brand/></div>
              <button type="button" className="ev-mobile-close" aria-label="Close navigation menu" onClick={closeMenu}><X size={22} aria-hidden="true"/></button>
            </div>
            <p>EVA &amp; Rubber Sheet Solutions</p>
          </div>
          <div className="ev-mobile-drawer-panel">
            <nav className="ev-mobile-links" aria-label="Mobile navigation">
              {links.map(([label,href],index)=>{
                const Icon=mobileIcons[index];
                const text=<><Icon size={22} aria-hidden="true"/><span>{label}</span></>;
                const active=selected(href)?"selected":"";
                return label==="Products"?
                  <details key={href} className="ev-mobile-products">
                    <summary className={active}>{text}<ChevronDown size={18} aria-hidden="true"/></summary>
                    <div className="ev-mobile-dropdown">
                      {productLinks.map(([name,url])=><Link key={url} href={url} aria-current={path===url?"page":undefined} onClick={closeMenu}>{name}<ChevronRight size={15} aria-hidden="true"/></Link>)}
                    </div>
                  </details>:
                  <Link key={href} href={href} aria-current={path===href?"page":undefined} className={active} onClick={closeMenu}>{text}<ChevronRight size={18} aria-hidden="true"/></Link>;
              })}
            </nav>
            <div className="ev-mobile-drawer-actions">
              <Link href="/request-quote" className="ev-button ev-btnblue ev-mobile-quote" onClick={closeMenu}><FileText size={21} aria-hidden="true"/><span>Request a Quote</span><ArrowRight size={19} aria-hidden="true"/></Link>
              <a className="ev-button ev-whatsapp ev-drawer-whatsapp" href={whatsappInquiry("Hello EVA Rubber Sheet Solutions, I would like to enquire about EVA or rubber sheets.")} target="_blank" rel="noopener noreferrer" onClick={closeMenu}><MessageCircle size={21} aria-hidden="true"/><span>WhatsApp Inquiry</span><ArrowRight size={19} aria-hidden="true"/></a>
            </div>
            <address className="ev-drawer-contact">
              <a href={companyPhoneHref}><Phone size={18} aria-hidden="true"/><span>{companyPhone}</span></a>
              <a href={companyEmailHref}><Mail size={18} aria-hidden="true"/><span>{companyEmail}</span></a>
            </address>
            <div className="ev-mobile-drawer-wave" aria-hidden="true"/>
          </div>
        </div>
      </dialog>
    </header>
  </>;
}
function FooterSocials() {
  return <div className="ev-foot-social" aria-label="Social channels pending verification">
    <Linkedin aria-hidden="true"/><Youtube aria-hidden="true"/><Instagram aria-hidden="true"/>
  </div>;
}

export function Footer() {
  const sections = [
    {title:"Quick Links",content:links.map(([name,href])=><Link key={href} href={href}>{name}</Link>)},
    {title:"Our Products",content:[
      ["EVA Sheets","/products/eva-sheets"],
      ["Rubber Sheets","/products/rubber-sheets"],
      ["Anti-Skid Sheets","/products/category/anti-skid-rubber-sheets"],
      ["Custom Cut Sheets","/products/category/custom-cut-sheets"],
    ].map(([name,href])=><Link href={href} key={href}>{name}</Link>)},
    {title:"Contact Us",content:<><p><Phone size={15}/> <a href={companyPhoneHref}>{companyPhone}</a></p><p><Mail size={15}/> <a href={companyEmailHref}>{companyEmail}</a></p><p><MapPin size={15}/> India · Client location pending</p><Link href="/contact" className="ev-outline-green"><MessageCircle size={17}/> Send an Inquiry</Link></>},
    {title:"Request a Quote",content:<><p>Share product specifications for a tailored B2B quotation.</p><Link href="/request-quote" className="ev-button ev-btnwhite">Request a Quote <ArrowUpRight size={16}/></Link></>},
  ];

  return <footer className="ev-footer"><div className="ev-container">
    <div className="ev-footergrid">
      <div className="ev-footerintro"><div className="ev-footer-brand-row"><Brand/><FooterSocials/></div>
        <p>Industrial EVA and rubber sheet materials for manufacturers and bulk buyers. Product details and capabilities are confirmed during quotation.</p>
      </div>
      {sections.map(({title,content})=><div className="ev-footer-desktop-section" key={title}><h4>{title}</h4>{content}</div>)}
    </div>
    <div className="ev-mobile-footer" aria-label="Footer sections">
      {sections.map(({title,content})=><details key={title}>
        <summary>{title}<ChevronDown size={17} aria-hidden="true"/></summary>
        <div className="ev-mobile-footer-content">{content}</div>
      </details>)}
    </div>
    <div className="ev-copyright"><span>© {new Date().getFullYear()} EVA Rubber Sheet Solutions. Client information pending verification.</span><span><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms">Terms &amp; Conditions</Link><Link href="/sitemap.xml">Sitemap</Link></span></div>
  </div></footer>;
}
