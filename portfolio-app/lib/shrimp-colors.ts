type Rgb = [number, number, number];
export type Shrimp = {
  colors: { color: string; backgroundColor: string };
  star: { color: string; stroke?: string } | null;
  is_dragon: boolean;
  obtained_at?: string; // missing on shrimp from before dates were kept
  result: { text: string; bounce_ms: number } | null;
};

const min_contrast = 3;
const dragon_chance = 0.01;
const color_table: Rgb[] = [
  [0, 0, 1],
  [0, 1, 0],
  [0, 1, 1],
  [1, 0, 0],
  [1, 0, 1],
  [1, 1, 0],
  [1, 1, 1],
];

const bounce_ms = 2000;
const dragon_texts = {
  dragon: "Woah! You got a dragon!",
  star_dragon: "Absolute cinema!!! You got a STAR DRAGON!",
};

const star_colors = [
  {
    hex: "#000000",
    match_percent: 0.995,
    star_hex: "#C4C4C4",
    star_border_hex: "#021327",
    star_text: "Nice! You got the SILVER STAR!",
  },
  {
    hex: "#FFFFFF",
    match_percent: 0.978,
    star_hex: "#FFD700",
    star_border_hex: "#7F6921",
    star_text: "Sweet!! You got the GOLD STAR!",
  },
  {
    hex: "#FF0000",
    match_percent: 0.97,
    star_hex: "#FF0000",
    star_border_hex: "#520000",
    star_text: "Amazing!! You got the RUBY STAR!",
  },
  {
    hex: "#00FF00",
    match_percent: 0.97,
    star_hex: "#00FF00",
    star_border_hex: "#005200",
    star_text: "Amazing!! You got the EMERALD STAR!",
  },
  {
    hex: "#0000FF",
    match_percent: 0.97,
    star_hex: "#0000FF",
    star_border_hex: "#000052",
    star_text: "Amazing!! You got the SAPPHIRE STAR!",
  },
  {
    hex: "#3900BC",
    match_percent: 0.99,
    star_hex: "#2AE4CC",
    star_border_hex: "#FFD700",
    bounce_ms: 5000,
    star_text: "No shot!!!! You got the LEGENDARY STAR!",
    star_dragon_text: "You just rolled a 1 in 41 million odds!!!!!",
  },
];

function luminance(rgb: Rgb) {
  const [r, g, b] = rgb.map((value) => (value <= 10 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
}

function contrast(first: Rgb, second: Rgb) {
  const [a, b] = [luminance(first), luminance(second)];
  return Math.max(a, b) / Math.min(a, b);
}

function color_match(first: Rgb, second: Rgb) {
  const distance = Math.hypot(...first.map((value, i) => value - second[i]));
  return 1 - distance / Math.hypot(255, 255, 255);
}

function hex_to_rgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

function rgb_to_hex(rgb: Rgb) {
  return `#${rgb.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

// The first number picks a row of the table, the next 3 roll its red, green and blue from 00 to FF,
// and the last one is the saturation, which fills in the channels below the strongest one
function pick_shrimp_color(random_batch: Uint32Array): Rgb {
  const row = color_table[random_batch[0] % color_table.length];
  const [red, green, blue, saturation] = random_batch.slice(1).map((value) => value % 256);
  const rolled = [red, green, blue].map((value, i) => value * row[i]);
  const strongest = Math.max(...rolled);

  return rolled.map((value) => Math.round(strongest - (saturation / 255) * (strongest - value))) as Rgb;
}

// The exact opposite color, or the closest shade of it that has enough contrast
function pick_background(shrimp: Rgb): Rgb {
  const opposite = shrimp.map((value) => 255 - value);
  
  for (let step = 0; ; step++) {
    for (const end of [0, 255]) {
      const shade = opposite.map((value) => Math.round(value + ((end - value) * step) / 255)) as Rgb;
      if (contrast(shrimp, shade) >= min_contrast) return shade;
    }
  }
}

export function random_shrimp(): Shrimp {
  const random_batch = new Uint32Array(5);
  crypto.getRandomValues(random_batch);

  const shrimp_rgb = pick_shrimp_color(random_batch);
  const colors = { color: rgb_to_hex(shrimp_rgb), backgroundColor: rgb_to_hex(pick_background(shrimp_rgb)) };
  const star = star_colors.find(({ hex, match_percent }) => color_match(shrimp_rgb, hex_to_rgb(hex)) >= match_percent);
  const is_dragon = Math.random() < dragon_chance;
  const dragon_text = star ? (star.star_dragon_text ?? dragon_texts.star_dragon) : dragon_texts.dragon;
  const text = is_dragon ? dragon_text : star?.star_text;

  return {
    colors,
    star: star ? { color: star.star_hex, stroke: star.star_border_hex } : null,
    is_dragon,
    obtained_at: new Date().toISOString(),
    result: text ? { text, bounce_ms: star?.bounce_ms ?? bounce_ms } : null,
  };
}

// The parts worth keeping, without the roll's text
export const shrimp_data = ({ colors, star, is_dragon, obtained_at }: Shrimp) => ({ colors, star, is_dragon, obtained_at });

export function parse_shrimp(data: unknown): Shrimp | null {
  const { colors, star, is_dragon, obtained_at } = (data ?? {}) as Partial<Shrimp>;

  if (typeof colors?.color !== "string" || typeof colors.backgroundColor !== "string") return null;
  return {
    colors: { color: colors.color, backgroundColor: colors.backgroundColor },
    star: typeof star?.color === "string" ? { color: star.color, stroke: star.stroke } : null,
    is_dragon: is_dragon === true,
    obtained_at: typeof obtained_at === "string" && !Number.isNaN(Date.parse(obtained_at)) ? obtained_at : undefined,
    result: null,
  };
}
