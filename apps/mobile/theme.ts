// Social One
export type Mode = "young" | "standard" | "comfort";
function mix(hex: string, to: number, k: number) {
  return "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k).toString(16).padStart(2, "0")).join("");
}
function lum(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const keep = ["bottomBar", "tabActive", "tabLabelActive"];
export function themed<T extends object>(base: T, light: boolean, mode: Mode): T {
  return Object.fromEntries(Object.entries(base).map(([name, style]) => {
    const o: Record<string, any> = { ...(style as object) };
    if (mode === "comfort") for (const k of ["fontSize", "lineHeight"]) if (o[k]) o[k] = Math.round(o[k] * 1.2);
    if (mode === "young" && o.borderRadius) o.borderRadius = Math.round(o.borderRadius * 1.4);
    if (light && !keep.includes(name)) for (const k of Object.keys(o)) {
      let v = o[k];
      if (!/color$/i.test(k) || typeof v !== "string" || !v.startsWith("#")) continue;
      if (v.length === 4) v = "#" + [...v.slice(1)].map((c) => c + c).join("");
      const l = lum(v);
      if (k === "color" && l > 0.35) o[k] = mix(v, 0, 0.7);
      if (k === "backgroundColor" && l < 0.25) o[k] = l < 0.07 ? "#eef1f8" : "#ffffff";
      if (/border.*color/i.test(k) && l < 0.4) o[k] = mix(v, 255, 0.78);
    }
    return [name, o];
  })) as T;
}
