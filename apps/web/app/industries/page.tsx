import Link from "next/link";
import { ArrowUpRight, Box, Building2, Car, Cog, Cpu, Dumbbell, Grid2X2, HeartPulse, Layers, ShieldCheck, Settings2 } from "lucide-react";
import { MaterialArt, type ArtVariant } from "../../components/material-art";
import { CTA, PageHero, SectionTitle } from "../../components/showcase";

const applications = [
  { title: "Sports & Fitness", description: "Gym flooring, yoga mats, protective padding and sports equipment.", art: "gym-floor", icon: Dumbbell },
  { title: "Automotive", description: "Anti-vibration, insulation and cushioning components for automobiles.", art: "industries-automotive", icon: Car },
  { title: "Packaging", description: "Protective, shock-absorbent and customized packaging solutions.", art: "packaging", icon: Box },
  { title: "Construction", description: "Insulation, sealing, flooring and expansion joint applications.", art: "construction", icon: Building2 },
  { title: "Industrial", description: "Gaskets, seals, lining, cushioning and vibration control.", art: "manufacturing", icon: Cog },
  { title: "Medical & Healthcare", description: "Cushioning, padding and hygienic applications for medical equipment.", art: "medical", icon: HeartPulse },
  { title: "Consumer & Lifestyle", description: "Play mats, flooring, crafts and general-purpose applications.", art: "sports", icon: Grid2X2 },
  { title: "Electronics", description: "Insulating and protective components for electronic products.", art: "electronics", icon: Cpu },
] satisfies { title: string; description: string; art: ArtVariant; icon: typeof Box }[];

export default function Industries() {
  return (
    <main className="ev-site ev-industries-reference">
      <PageHero eyebrow="INDUSTRIES WE SERVE" title="Reliable EVA & Rubber Sheet Solutions for"
        accent="Diverse Industries" description="High-performance, durable and customized sheet materials catering to a wide range of industrial applications."
        art="industries-hero" features={[{icon:ShieldCheck,label:"Durable"},{icon:Layers,label:"Customizable"},{icon:Settings2,label:"Versatile"},{icon:Box,label:"Cost-Effective"}]}/>
      <section className="ev-container ev-pad">
        <SectionTitle title="Our Industry Applications" desc="Explore versatile EVA and rubber sheet solutions for cushioning, protection and insulation across industries." />
        <div className="ev-industrycards">
          {applications.map(({ title, description, art, icon: Icon }) => (
            <Link key={title} href={"/request-quote?industry=" + encodeURIComponent(title)} className="ev-industrycard">
              <div className="ev-industryimage"><MaterialArt variant={art} /></div>
              <div className="ev-industrystamp"><Icon size={26} /></div>
              <div className="ev-industrybody"><h3>{title}</h3><p>{description}</p>
                <span className="ev-roundarrow"><ArrowUpRight size={16} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <CTA title="Need a Solution for Your Industry?" desc="Tell us your application and our experts will recommend a suitable EVA and rubber sheet solution." />
    </main>
  );
}
