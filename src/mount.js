import * as d3 from "d3";
import { theme } from "./theme.js";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let tip;

function tooltip() {
  if (!tip) {
    tip = d3.select(document.body).append("div").attr("role", "status").style("position", "fixed").style("z-index", 9)
      .style("pointer-events", "none").style("display", "none").style("max-width", "260px").style("padding", "7px 11px")
      .style("border-radius", "10px").style("background", "#000").style("color", "#faf0dc").style("font", `14px/1.3 ${theme.font}`);
    tip.append("b").style("color", "#eec37c").style("margin-right", "6px");
    tip.append("span");
    addEventListener("scroll", () => tip.style("display", "none"), { passive: true });
  }
  return tip;
}

// Sizes the chart to its container, draws it once when it scrolls into view, and redraws on resize.
export function mount(target, options, draw) {
  const root = d3.select(target);
  if (root.empty()) throw new Error(`solarpunq charts: nothing found for ${target}`);
  const { height = 260, title, subtitle, source, note, label = title } = options;
  root.selectAll("*").remove();
  if (title) root.append("h3").text(title);
  if (subtitle) root.append("p").text(subtitle);
  const svg = root.append("svg").attr("role", "img").attr("aria-label", label ?? null).attr("height", height)
    .style("display", "block").style("width", "100%").style("font", `${theme.size}px ${theme.font}`).style("fill", theme.color.soft);
  if (source) root.append("p").text(`Source: ${source}`);
  if (note) root.append("p").text(`* ${note}`);

  let seen = false, last = 0;
  const node = svg.node();
  const render = (animate) => {
    const width = node.clientWidth;
    if (!width) return;
    last = width;
    svg.selectAll("*").interrupt().remove();
    svg.attr("viewBox", [0, 0, width, height]);
    draw({
      svg, width, height,
      // A transition when the chart is arriving, the plain selection when it is only being resized.
      move: (sel, delay = 0, duration = theme.motion.duration) => animate ? sel.transition().delay(delay).duration(duration).ease(d3.easeCubicOut) : sel,
      from: (value, end) => animate ? value : end,
      tip: (sel, name, text) => sel
        .on("pointermove pointerdown", (event, d) => {
          const box = tooltip().style("display", "block");
          box.select("b").text(name(d)); box.select("span").text(text(d));
          const w = box.node().offsetWidth;
          box.style("left", `${Math.max(8, Math.min(innerWidth - w - 8, event.clientX - w / 2))}px`).style("top", `${Math.max(8, event.clientY - 48)}px`);
        })
        .on("pointerleave", () => tooltip().style("display", "none")),
    });
  };
  const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; watch.disconnect(); render(!still()); } }, { threshold: 0.25 });
  const size = new ResizeObserver(() => { if (seen && node.clientWidth !== last) render(false); });
  watch.observe(node); size.observe(node);
  return { svg: node, replay: () => { seen = true; render(!still()); }, destroy: () => { watch.disconnect(); size.disconnect(); root.selectAll("*").remove(); } };
}

export const ids = (() => { let n = 0; return (name) => `solarpunq-${name}-${++n}`; })();

export function axisText(sel) {
  sel.select(".domain").remove();
  sel.selectAll("line").attr("stroke", theme.color.rule);
  sel.selectAll("text").attr("fill", theme.color.soft).attr("font-family", theme.font).attr("font-size", theme.size);
  return sel;
}
