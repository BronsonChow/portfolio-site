import { create_local_store } from "@/lib/local-store";

type Rgb = [number, number, number];
export type Shrimp = {
  colors: { color: string; backgroundColor: string };
  star: { color: string; stroke?: string } | null;
  is_dragon: boolean;
  result: { text: string; bounce_ms: number } | null;
};

const max_chroma = 0.3;
const min_contrast = 3;
const dragon_chance = 0.01;

const bounce_ms = 2000;
const roll_texts = {
  star: "Nice! You got a star!",
  dragon: "Woah!! You got a dragon!",
  star_dragon: "Absolute cinema!!! You got a STAR DRAGON!",
};

const star_colors = [
  { hex: "#000000", match_percent: 0.999, star_hex: "#C4C4C4", star_border_hex: "#021327" },
  { hex: "#FFFFFF", match_percent: 0.99, star_hex: "#FFD700", star_border_hex: "#7F6921" },
  {
    hex: "#3900BC",
    match_percent: 0.999,
    star_hex: "#2AE4CC",
    star_border_hex: "#FFD700",
    bounce_ms: 5000,
    star_text: "No shot!!!! You got the LEGENDARY STAR!",
    star_dragon_text: "You just rolled a 1 in 74 million odds!!!!!",
  },
];

function seeded_random(seed: number) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function oklch_to_linear_rgb(lightness: number, chroma: number, hue: number): Rgb {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clip = (value: number) => Math.min(1, Math.max(0, value));
  return [
    clip(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), // cone response to red
    clip(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), // cone response to green
    clip(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s), // cone response to blue
  ];
}

function contrast(first: Rgb, second: Rgb) {
  const [a, b] = [first, second].map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
  return Math.max(a, b) / Math.min(a, b);
}

function to_rgb_255(linear: Rgb) {
  return linear.map((value) => 255 * (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055)) as Rgb;
}

function color_match(first: Rgb, second: Rgb) {
  const distance = Math.hypot(...first.map((value, i) => value - second[i]));
  return 1 - distance / Math.hypot(255, 255, 255);
}

function hex_to_rgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

export function pick_shrimp_colors(seed: number) {
  const random = seeded_random(seed);
  while (true) {
    const hue = random() * 360;
    const chroma = random() * max_chroma;
    const lightness = random();
    const opposite_hue = (hue + 180) % 360;
    const shrimp = oklch_to_linear_rgb(lightness, chroma, hue);
    const button = oklch_to_linear_rgb(1 - lightness, chroma, opposite_hue);
    if (contrast(shrimp, button) < min_contrast) continue;
    return {
      color: `oklch(${lightness} ${chroma} ${hue})`,
      backgroundColor: `oklch(${1 - lightness} ${chroma} ${opposite_hue})`,
      shown: [to_rgb_255(shrimp), to_rgb_255(button)],
    };
  }
}

export function random_shrimp(): Shrimp {
  const { shown, ...colors } = pick_shrimp_colors(Date.now());
  // The shrimp's color is checked before the button's, so it picks the star when both match
  const [star] = shown.flatMap((color) =>
    star_colors.filter(({ hex, match_percent }) => color_match(color, hex_to_rgb(hex)) >= match_percent),
  );
  const is_dragon = Math.random() < dragon_chance;
  const star_text = is_dragon ? (star?.star_dragon_text ?? roll_texts.star_dragon) : (star?.star_text ?? roll_texts.star);
  return {
    colors,
    star: star ? { color: star.star_hex, stroke: star.star_border_hex } : null,
    is_dragon,
    result: star
      ? { text: star_text, bounce_ms: star.bounce_ms ?? bounce_ms }
      : is_dragon
        ? { text: roll_texts.dragon, bounce_ms }
        : null,
  };
}

function parse_shrimp(data: unknown): Shrimp | null {
  const { colors, star, is_dragon } = (data ?? {}) as Partial<Shrimp>;
  if (typeof colors?.color !== "string" || typeof colors.backgroundColor !== "string") return null;
  return {
    colors: { color: colors.color, backgroundColor: colors.backgroundColor },
    star: typeof star?.color === "string" ? { color: star.color, stroke: star.stroke } : null,
    is_dragon: is_dragon === true,
    result: null,
  };
}

// The shrimp to keep showing while it's locked, or null when it's unlocked
export const locked_shrimp_store = create_local_store<Shrimp | null>("locked-shrimp", null, parse_shrimp);

function parse_counts(data: unknown): Record<string, number> {
  return Object.fromEntries(Object.entries(data ?? {}).filter(([, count]) => Number.isSafeInteger(count)));
}

// How many times each user (by id) has randomized the shrimp in this browser
export const shrimp_count_store = create_local_store<Record<string, number>>("shrimp-counts", {}, parse_counts);
