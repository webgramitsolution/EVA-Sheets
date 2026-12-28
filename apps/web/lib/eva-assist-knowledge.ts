export type AssistReply = { text: string; link?: { label: string; href: string }; quote?: boolean };

const materials = [
  { pattern: /\bnitrile\b/, text: "Nitrile rubber is an option to discuss for oil exposure. Share the oil type, temperature and contact duration so the team can confirm the grade.", label: "Nitrile rubber sheets", href: "/products/category/nitrile-rubber-sheets" },
  { pattern: /anti[- ]?skid|anti[- ]?slip|traction/, text: "Textured rubber sheets are an option for grip and surface protection. Tell us about the surface, traffic and exposure to water or oil.", label: "Anti-skid rubber sheets", href: "/products/category/anti-skid-rubber-sheets" },
  { pattern: /co[- ]?polymer/, text: "Ask about EVA co-polymer grades for applications that require flexibility and durability. The team can review the finish, size and material grade for your use.", label: "EVA co-polymer sheets", href: "/products/category/eva-co-polymer-sheets" },
  { pattern: /custom[- ]?cut|cut to size|custom shape/, text: "For custom-cut sheets, share the material, dimensions, thickness, quantity and any drawing. Our team can review the cut and tolerance requirements.", label: "Custom-cut sheets", href: "/products/category/custom-cut-sheets" },
  { pattern: /\brubber\b/, text: "Rubber sheets are used for protection, cushioning and vibration control. Tell me the application and any exposure to heat, water or oil so we can narrow down the options.", label: "Rubber sheets", href: "/products/industrial-rubber-sheet" },
  { pattern: /\b(?:eva|foam)\b/, text: "EVA foam sheets are a lightweight option for cushioning and protection. Share the intended use, size and thickness to help the team review the right grade.", label: "EVA sheets", href: "/products/eva-sheets" },
];

const applications = [
  [/automotive|vehicle|car seat/, "For automotive use, tell us whether the sheet is for interior cushioning, insulation or vibration control, along with the operating conditions."],
  [/footwear|shoe|insole/, "For footwear, tell us whether the material is for insoles, midsoles or cushioning, and share the desired thickness and firmness."],
  [/packaging|packing|insert/, "For protective packaging, share the item size, weight, fragility and any custom cutout or cushioning needs."],
  [/construction|building|expansion joint/, "For construction, share whether the application is padding, sealing, flooring or insulation, and include the environmental conditions."],
] as const;

export function answerInquiry(message: string): AssistReply {
  const query = message.toLowerCase();
  if (/quote|quotation|price|cost|stock|availability|bulk|\brate\b|\border\b|kitna|कीमत/.test(query)) {
    return { text: "I can help you request a quotation. Our team will confirm pricing, availability and lead time after reviewing your requirements.", quote: true };
  }
  if (/certification|certified|\biso\b|rohs|reach compliant|test report/.test(query)) {
    return { text: "Please share the product and the exact certificate or standard you need. Our team can confirm which documents are available for that material.", link: {label:"Quality information",href:"/quality"} };
  }
  if (/technical|specification|thickness|density|hardness|tolerance|temperature/.test(query)) {
    return { text: "Technical values depend on the grade and application. Share your required thickness, size, density or hardness, and any operating conditions. Our team can confirm suitable options.", link: {label:"Technical resources",href:"/resources"} };
  }
  const application = applications.find(([pattern]) => pattern.test(query));
  if (application) return { text: application[1], link: {label:"Explore applications",href:"/industries"} };
  const material = materials.find(({pattern}) => pattern.test(query));
  if (material) return { text: material.text, link: {label:material.label,href:material.href} };
  if (/application|industries|industrial|use case/.test(query)) return {text:"We support automotive, footwear, packaging, construction and other industrial applications. Which application are you working on?",link:{label:"Explore industries",href:"/industries"}};
  if (/product|material|sheet/.test(query)) return {text:"I can help you explore EVA foam, industrial rubber, anti-skid and custom-cut sheets. Which material or application do you have in mind?",link:{label:"View product range",href:"/products/eva-sheets"}};
  if (/contact|human|whatsapp|phone|email/.test(query)) return {text:"You can contact our team for product selection, technical details or quote follow-up.",link:{label:"Contact our team",href:"/contact"}};
  if (/^(hello|hi|hey|namaste|नमस्ते)[!. ]*$/.test(query)) return {text:"Hello! What material or application are you working on?"};
  return {text:"Tell me which material or application you’re considering. I can help with EVA and rubber sheets, custom sizes, technical inquiries or a quotation."};
}
