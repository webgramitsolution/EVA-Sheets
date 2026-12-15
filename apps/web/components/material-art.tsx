export type ArtVariant =
  | "stack" | "roll" | "manufacturing" | "rubber" | "texture"
  | "factory" | "sports" | "auto" | "packaging" | "construction"
  | "medical" | "electronics" | "footwear" | "industrial"
  | "quality" | "colors" | "tiles" | "sheets" | "lab"
  | "product-stack" | "electrical" | "gym-floor" | "home-hero" | "wet-rubber" | "thickness";

const images: Record<ArtVariant, [file: string, alt: string]> = {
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
