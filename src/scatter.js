import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount, axisText } from "./mount.js";

// data: [{ name, x, y }]
// The trend line is a least-squares fit. It leaves out the highlighted dot, and says so on hover.
export function scatter(target, data, { height = 250, highlight, trend = true, xLabel = "", xUnit = "", yUnit = "", ...options } = {}) {
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    const left = 34, right = width - 14, top = 14, bottom = height - (xLabel ? 42 : 24);
    const x = d3.scaleLinear([0, d3.max(data, (d) => d.x) * 1.05], [left, right]), y = d3.scaleLinear([0, d3.max(data, (d) => d.y)], [bottom, top]).nice(2);
    axisText(svg.append("g").attr("transform", `translate(${left},0)`).call(d3.axisLeft(y).ticks(2).tickSize(-(right - left)))).selectAll("text").attr("x", -8);
    axisText(svg.append("g").attr("transform", `translate(0,${bottom})`).call(d3.axisBottom(x).ticks(3).tickSize(0))).selectAll("text").attr("y", 9);
    if (xLabel) svg.append("text").attr("x", (left + right) / 2).attr("y", height - 5).attr("text-anchor", "middle").text(xLabel);
    if (trend) {
      const fit = data.filter((d) => d.name !== highlight), mx = d3.mean(fit, (d) => d.x), my = d3.mean(fit, (d) => d.y);
      const slope = d3.sum(fit, (d) => (d.x - mx) * (d.y - my)) / d3.sum(fit, (d) => (d.x - mx) ** 2), at = (v) => my + slope * (v - mx), [a, b] = d3.extent(fit, (d) => d.x);
      const l = svg.append("line").attr("stroke", theme.color.soft).attr("stroke-width", 1.5).attr("stroke-dasharray", "6 4").attr("x1", x(a)).attr("y1", y(at(a))).attr("x2", x(from(a, b))).attr("y2", y(at(from(a, b))));
      move(l, theme.motion.duration).attr("x2", x(b)).attr("y2", y(at(b)));
      tip(l, () => "Trend", () => highlight ? `Without ${highlight}` : "All points");
    }
    const dots = svg.append("g").attr("stroke", theme.color.paper).attr("stroke-width", 2).selectAll("circle").data(data).join("circle").attr("cx", (d) => x(d.x)).attr("cy", (d) => y(d.y)).attr("fill", (d) => d.name === highlight ? theme.color.point : theme.color.quiet).attr("r", from(0, 5.5));
    move(dots, (_, i) => i * theme.motion.stagger, 400).attr("r", 5.5);
    tip(dots, (d) => d.name, (d) => `${d.x} ${xUnit}, ${d.y} ${yUnit}`);
    svg.append("g").attr("pointer-events", "none").selectAll("text").data(data.filter((d) => d.name === highlight)).join("text").attr("x", (d) => x(d.x)).attr("y", (d) => y(d.y) + 22).attr("text-anchor", "middle").attr("font-weight", 700).attr("fill", theme.color.ink).text((d) => d.name);
  });
}
