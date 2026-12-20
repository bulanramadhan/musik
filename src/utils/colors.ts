type RGB = { r: number; g: number; b: number };

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const parseHex = (hex: string): RGB => {
  const normalized = hex.replace("#", "");
  const value = normalized.length === 3
    ? normalized.split("").map((part) => part + part).join("")
    : normalized;
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
};

const toHex = ({ r, g, b }: RGB) =>
  `#${[r, g, b].map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;

export const mixHex = (from: string, to: string, amount: number): string => {
  const a = parseHex(from);
  const b = parseHex(to);
  const progress = clamp01(amount);

  return toHex({
    r: a.r + (b.r - a.r) * progress,
    g: a.g + (b.g - a.g) * progress,
    b: a.b + (b.b - a.b) * progress,
  });
};

export const getAdaptivePalette = (energy: number) => {
  const intensity = clamp01((energy - 0.12) / 0.72);

  return {
    background: mixHex("#F1EFE8", "#101629", intensity * 0.92),
    foreground: mixHex("#151515", "#F1EFE8", intensity),
    accent: mixHex("#3155D9", "#F04438", intensity),
    secondary: mixHex("#F5C842", "#D83F8F", intensity),
    tertiary: mixHex("#23B8C8", "#8B5CF6", intensity),
    intensity,
  };
};
