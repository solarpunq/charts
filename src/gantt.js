import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount, axisText } from "./mount.js";

// data: [{ name, start: Date, end: Date, done: 0 to 1 }]
export function gantt(target, data, { height = 290, today, labelWidth = 96, tickFormat = d3.timeFormat("%b"), ...options } = {}) {
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    const top = 30, bottom = height - 28, x = d3.scaleTime([d3.min(data, (d) => d.start), d3.max(data, (d) => d.end)], [labelWidth, width - 12]);
    const y = d3.scaleBand(data.map((d) => d.name), [top, bottom]), thick = 20, day = d3.timeFormat("%b %-d"), long = (d) => x(d.end) - x(d.start);
    axisText(svg.append("g").attr("transform", `translate(0,${bottom})`).call(d3.axisBottom(x).ticks(4).tickFormat(tickFormat).tickSize(-(bottom - top)))).selectAll("text").attr("y", 9).attr("text-anchor", "start").attr("display", (d) => x(d) > width - 40 ? "none" : null);
    const g = svg.append("g").selectAll("g").data(data).join("g").attr("transform", (d) => `translate(${x(d.start)},${y(d.name) + (y.bandwidth() - thick) / 2})`), wait = (_, i) => i * theme.motion.stagger * 2;
    const add = (list, fill, w) => { const r = list.append("rect").attr("height", thick).attr("rx", thick / 2).attr("fill", fill).attr("width", (d) => from(0, w(d))); move(r, wait).attr("width", w); };
    add(g, theme.color.lavender, long);
    add(g.filter((d) => d.done > 0), theme.color.point, (d) => Math.max(thick, long(d) * d.done));
    tip(g, (d) => d.name, (d) => `${day(d.start)} to ${day(d.end)}, ${d3.format(".0%")(d.done)} done`);
    svg.append("g").selectAll("text").data(data).join("text").attr("x", labelWidth - 10).attr("y", (d) => y(d.name) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end").attr("fill", theme.color.ink).text((d) => d.name);
    if (today) {
      svg.append("line").attr("x1", x(today)).attr("x2", x(today)).attr("y1", top - 6).attr("y2", bottom).attr("stroke", theme.color.ink).attr("stroke-width", 1.5).attr("pointer-events", "none");
      svg.append("text").attr("x", x(today)).attr("y", top - 12).attr("text-anchor", "middle").attr("font-weight", 700).attr("fill", theme.color.ink).text("Today");
    }
  });
}
