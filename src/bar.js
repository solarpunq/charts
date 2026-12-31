import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount } from "./mount.js";

// data: [{ name, value }]
// highlight: the one bar that gets the colour. The biggest, unless you say otherwise.
export function bar(target, data, { height = 250, highlight, sort = true, format = String, unit = "", labelWidth = 76, ...options } = {}) {
  const rows = sort ? d3.sort(data, (d) => -d.value) : data, point = highlight ?? d3.greatest(rows, (d) => d.value).name;
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    const x = d3.scaleLinear([0, d3.max(rows, (d) => d.value)], [0, width - labelWidth - 40]), y = d3.scaleBand(rows.map((d) => d.name), [8, height - 8]), thick = Math.min(22, y.bandwidth() * 0.7);
    const shape = (w) => { const r = Math.min(4, w); return `M0 0H${w - r}q${r} 0 ${r} ${r}v${thick - 2 * r}q0 ${r} ${-r} ${r}H0Z`; };
    const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (d) => `translate(${labelWidth},${y(d.name) + (y.bandwidth() - thick) / 2})`), wait = (_, i) => i * theme.motion.stagger * 1.5;
    const bars = g.append("path").attr("fill", (d) => d.name === point ? theme.color.point : theme.color.quiet).attr("d", (d) => shape(from(0, x(d.value))));
    move(bars, wait).attr("d", (d) => shape(x(d.value)));
    const label = g.append("text").attr("y", thick / 2).attr("dy", "0.35em").attr("fill", theme.color.ink).attr("font-weight", (d) => d.name === point ? 700 : 400).text((d) => format(d.value)).attr("x", (d) => from(8, x(d.value) + 8));
    move(label, wait).attr("x", (d) => x(d.value) + 8);
    g.append("text").attr("x", -10).attr("y", thick / 2).attr("dy", "0.35em").attr("text-anchor", "end").attr("fill", theme.color.ink).text((d) => d.name);
    tip(bars, (d) => d.name, (d) => `${format(d.value)} ${unit}`);
  });
}
