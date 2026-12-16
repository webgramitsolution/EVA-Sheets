export type ArtVariant =
  | "industries-hero" | "industries-automotive"
  | "catalog-anti-skid" | "catalog-co-polymer" | "catalog-nitrile" | "catalog-custom-cut"
  | "range-hero" | "about-cutting" | "about-warehouse" | "range-nitrile" | "eva-diamond"
  | "resources-hero"
  | "stack" | "roll" | "manufacturing" | "rubber" | "texture"
  | "factory" | "sports" | "auto" | "packaging" | "construction"
  | "medical" | "electronics" | "footwear" | "industrial"
  | "quality" | "colors" | "tiles" | "sheets" | "lab"
  | "product-stack" | "electrical" | "gym-floor" | "home-hero" | "wet-rubber" | "thickness"
  | "quality-reference" | "reference-panels" | "pellets" | "inspection" | "dispatch" | "compression" | "thickness-gauge" | "hardness" | "car-floor" | "eva-high-density" | "eva-blue-roll" | "eva-soft" | "eva-white";

const images: Record<ArtVariant, [file: string, alt: string]> = {
  "industries-hero": ["industries-hero", "Automotive seat with blue stitching in a vehicle assembly facility"],
  "industries-automotive": ["industries-automotive", "Black leather seating inside a vehicle"],
  "catalog-anti-skid": ["catalog-anti-skid", "Illustration of studded anti-skid rubber sheeting"],
  "catalog-co-polymer": ["catalog-co-polymer", "Illustration of stacked EVA co-polymer sheets"],
  "catalog-nitrile": ["catalog-nitrile", "Illustration of rolled nitrile rubber sheeting"],
  "catalog-custom-cut": ["catalog-custom-cut", "Illustration of sheets and gaskets cut to shape"],
  "range-hero": ["range-hero", "Blue, yellow, red and black textured EVA sheets in an industrial setting"],
  "about-cutting": ["about-cutting", "Stack of black rubber sheets beside a cutting machine"],
  "about-warehouse": ["about-warehouse", "Industrial warehouse racks and packed sheets ready for dispatch"],
  "range-nitrile": ["range-nitrile", "Textured blue sheet stacked on a white sheet"],
  "eva-diamond": ["eva-diamond", "Black EVA sheet with a raised diamond tread pattern"],
  "resources-hero": ["resources-hero", "Stacked colored EVA sheets on an industrial worktop"],
  stack: ["stack", "Stack of blue, yellow, red, green and black EVA sheets"],
  roll: ["colors", "Colored foam sheet rolls"],
  manufacturing: ["manufacturing", "Illustration of blue sheet extrusion machinery"],
  rubber: ["rubber", "Coiled black rubber sheet"],
  texture: ["texture", "Black anti-skid rubber with raised circular studs"],
  factory: ["factory", "Illustration of a modern industrial building"],
  sports: ["sports", "Blue and yellow interlocking foam floor mats"],
  auto: ["auto", "Black automotive seat with blue stitching"],
  packaging: ["packaging", "Custom cut foam insert in a shipping box"],
  construction: ["construction", "Yellow hard hat on layered insulation sheets"],
  medical: ["medical", "Blue cushioned medical examination table"],
  electronics: ["electronics", "Circuit board protected by a fitted foam insert"],
  footwear: ["footwear", "Black athletic shoe with a blue foam sole"],
  industrial: ["manufacturing", "Illustration of industrial sheet production"],
  quality: ["quality", "Illustration of a technician measuring a foam sheet"],
  colors: ["colors", "Blue, red and charcoal foam rolls"],
  "product-stack": ["product-stack", "Colorful EVA foam sheet samples on a pale studio background"],
  electrical: ["electrical", "Insulated cable cross sections"],
  "gym-floor": ["gym-floor", "Textured rubber gym flooring beside dumbbells"],
  tiles: ["tiles", "Stack of custom-cut colored foam sheets"],
  sheets: ["sheets", "Layered grey and white dense foam sheets"],
  lab: ["lab", "Illustration of a foam compression test"],
  "home-hero": ["home-hero", "Black rubber roll and curled colored EVA sheets"],
  "wet-rubber": ["wet-rubber", "Water droplets on textured rubber"],
  thickness: ["thickness", "Illustration of a gauge measuring sheet thickness"],
  "quality-reference": ["quality-reference", "Technician checking a blue EVA sheet with a thickness gauge"],
  "reference-panels": ["reference-panels", "Textured blue, yellow, red, green and black EVA sheets"],
  "pellets": ["pellets", "Clear EVA resin pellets"],
  "inspection": ["inspection", "Gloved hand inspecting a rubber sheet edge"],
  "dispatch": ["dispatch", "Wrapped and strapped industrial pallet"],
  "compression": ["compression", "Compression test on a blue foam disc"],
  "thickness-gauge": ["thickness-gauge", "Digital thickness gauge on a sheet sample"],
  "hardness": ["hardness", "Shore hardness gauge pressing on rubber"],
  "car-floor": ["car-floor", "Textured vehicle footwell mat"],
  "eva-high-density": ["eva-high-density", "Dark high-density EVA slabs"],
  "eva-blue-roll": ["eva-blue-roll", "Close-up of a blue EVA roll"],
  "eva-soft": ["eva-soft", "Colorful soft EVA foam sheets"],
  "eva-white": ["eva-white", "Stacked white EVA sheets"],
};

export function MaterialArt({
  variant = "stack",
  className = "",
  label,
}: { variant?: ArtVariant; className?: string; label?: string }) {
  const [file, alt] = images[variant];
  return (
    <img
      className={`visual-art ${className}`}
      src={`/media/${file}.webp`}
      alt={label ?? alt}
      loading={className.includes("hero") || variant === "home-hero" ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
