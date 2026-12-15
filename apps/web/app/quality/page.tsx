import Link from "next/link";
import { ArrowRight, BadgeCheck, Gauge, Leaf, ListChecks } from "lucide-react";
import { MaterialArt, type ArtVariant } from "../../components/material-art";
import { CTA, PageHero, SectionTitle, ShieldCheck, Layers, Settings2, ClipboardList } from "../../components/showcase";

const process: { title: string; art: ArtVariant; description: string }[] = [
  { title: "Raw Material Inspection", art: "pellets", description: "Check the raw material grade and specifications." },
  { title: "In-Process Quality Checks", art: "manufacturing", description: "Review sheet formation and dimensions during production." },
  { title: "Physical & Performance Testing", art: "texture", description: "Confirm thickness, density, hardness and compression requirements." },
  { title: "Final Inspection", art: "inspection", description: "Review the finish and dimensions before dispatch." },
  { title: "Packing & Dispatch", art: "dispatch", description: "Confirm packing and shipment requirements." },
];

const tests: { title: string; art: ArtVariant; description: string; icon: typeof Gauge }[] = [
  { title: "Compression Test", art: "compression", description: "Checks load response and cushioning performance.", icon: Gauge },
  { title: "Thickness Test", art: "thickness-gauge", description: "Measures thickness and uniformity across the sheet.", icon: ListChecks },
  { title: "Hardness Test", art: "hardness", description: "Measures material firmness on the requested Shore scale.", icon: ShieldCheck },
];

export default function Quality() {
  return (
    <main className="ev-site ev-quality-reference">
      <PageHero eyebrow="OUR QUALITY" title="Quality You Can" accent="Rely On" art="quality-reference"
        description="Quality review helps match EVA and rubber sheets to your material, performance and application requirements."
        features={[{icon:ShieldCheck,label:"Consistent Quality"},{icon:Layers,label:"Material Testing"},{icon:Settings2,label:"Process Control"},{icon:ClipboardList,label:"Industry Standards"}]} />
      <section className="ev-container ev-quality-standards" aria-label="Quality documentation">
        <strong>Quality & Compliance Documentation</strong>
        {[[BadgeCheck,"ISO 9001"],[Leaf,"RoHS"],[ShieldCheck,"REACH"],[ClipboardList,"Test Reports"]].map(([icon, label]) => {
          const Icon = icon as typeof BadgeCheck;
          return <Link key={String(label)} href="/contact"><Icon size={27} /><b>{String(label)}</b></Link>;
        })}
      </section>
      <section className="ev-container ev-pad">
        <SectionTitle kicker="OUR PROCESS" title="A Rigorous Quality Assurance Process"
          desc="From raw material selection to final dispatch, review the quality checks relevant to your sheet specification." />
        <div className="ev-processgrid">
          {process.map((step, index) => <article key={step.title}>
            <div className="ev-processimg"><MaterialArt variant={step.art} /></div>
            <span>{String(index + 1).padStart(2, "0")}</span>
            {index < process.length - 1 && <i className="ev-process-arrow" aria-hidden="true"><ArrowRight size={15}/></i>}
            <h3>{step.title}</h3><p>{step.description}</p>
          </article>)}
        </div>
      </section>
      <section className="ev-container ev-pad ev-testgrid">
        <div><div className="ev-minilabel blue">TESTING CAPABILITIES</div><h2>Testing & Validation</h2>
          <p>Request test methods and reports for the grade and application you need.</p>
          <Link href="/contact" className="ev-button ev-btnblue">Request Test Standards ↗</Link>
        </div>
        {tests.map(({ title, art, description, icon: Icon }) => <article key={title}>
          <MaterialArt variant={art} /><div className="ev-test-caption"><Icon size={21}/><div><h3>{title}</h3><p>{description}</p></div></div>
        </article>)}
      </section>
      <CTA title="Our Quality Commitment" desc="Discuss the technical standards, compliance documents and test data required for your application." icon={BadgeCheck} />
    </main>
  );
}
