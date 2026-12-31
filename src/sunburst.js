import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount } from "./mount.js";

// data: { name, children: [{ name, children: [{ name, value }] }] }
// Keep it to three or four groups. Past that, a bar chart is easier to read.
export function sunburst(target, data, { height = 290, colors = ["#7b5fd1", "#c99a3f", "#6d7f55", "#d9735f"], unit = "", ...options } = {}) {
  const tree = d3.hierarchy(data).sum((d) => d.value ?? 0).sort((a, b) => b.value - a.value), share = (d) => d3.format(".0%")(d.value / tree.value);
  const top = (d) => { while (d.depth > 1) d = d.parent; return d.data.name; };
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    const R = Math.min(height, width) / 2 - 6, inner = R * 0.27, mid = R * 0.72;
    const nodes = d3.partition().size([2 * Math.PI, 1])(tree).descendants().slice(1), color = d3.scaleOrdinal(tree.children.map((d) => d.data.name), colors);
    const arc = (k) => d3.arc().startAngle((d) => d.x0 * k).endAngle((d) => d.x1 * k).innerRadius((d) => d.depth === 1 ? inner : mid + 2 + (d.depth - 2) * (R - mid) / (tree.height - 1 || 1)).outerRadius((d) => d.depth === 1 ? mid : mid + (d.depth - 1) * (R - mid) / (tree.height - 1 || 1));
    const g = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);
    const slices = g.selectAll("path").data(nodes).join("path").attr("fill", (d) => color(top(d))).attr("fill-opacity", (d) => d.depth === 1 ? 1 : 0.5).attr("stroke", theme.color.paper).attr("stroke-width", 2).attr("d", arc(1));
    const spin = move(slices, (d) => (d.depth - 1) * 500);
    if (spin !== slices) { slices.attr("d", arc(0)); spin.attrTween("d", (d) => (t) => arc(t)(d)); }
    tip(slices, (d) => d.data.name, (d) => `${share(d)} ${unit}${d.depth > 1 ? `, part of ${d.parent.data.name}` : ""}`);
    const names = g.append("g").attr("pointer-events", "none").attr("text-anchor", "middle").selectAll("text").data(nodes.filter((d) => d.depth === 1 && d.x1 - d.x0 > 0.6)).join("text")
      .attr("transform", (d) => { const a = (d.x0 + d.x1) / 2, r = (inner + mid) / 2; return `translate(${r * Math.sin(a)},${-r * Math.cos(a)})`; })
      .attr("fill", (d) => d3.lab(color(d.data.name)).l < 52 ? "#fff" : theme.color.ink).attr("opacity", from(0, 1));
    names.append("tspan").attr("x", 0).attr("font-weight", 700).text((d) => d.data.name);
    names.append("tspan").attr("x", 0).attr("dy", 16).text(share);
    move(names, theme.motion.duration, 400).attr("opacity", 1);
  });
}
