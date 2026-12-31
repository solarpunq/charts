import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount, ids } from "./mount.js";

// data: [{ [time]: 1, Farming: 46, Building: 34, ... }]
// Every row is stretched to 100%, so it shows shares, never totals. Time runs down.
export function stackedArea(target, data, { height = 340, time = "year", keys = Object.keys(data[0]).filter((k) => k !== time), colors = theme.series, timeFormat = String, labelWidth = 52, ...options } = {}) {
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    const left = labelWidth, right = width - 14, top = 24, bottom = height - 10;
    const x = d3.scaleLinear([0, 1], [left, right]), y = d3.scaleLinear(d3.extent(data, (d) => d[time]), [top, bottom]);
    const layers = d3.stack().keys(keys).offset(d3.stackOffsetExpand)(data), color = d3.scaleOrdinal(keys, colors), clip = ids("clip");
    const share = (p) => d3.format(".0%")(p[1] - p[0]);

    const area = d3.area().y((p) => y(p.data[time])).x0((p) => x(p[0])).x1((p) => x(p[1])).curve(d3.curveMonotoneY);
    const mask = svg.append("clipPath").attr("id", clip).append("rect").attr("width", width).attr("height", from(0, height));
    const bands = svg.append("g").attr("clip-path", `url(#${clip})`).selectAll("path").data(layers).join("path")
      .attr("d", area).attr("fill", (d) => color(d.key)).attr("stroke", theme.color.paper).attr("stroke-width", 2);
    move(mask, 0, theme.motion.duration * 1.6).attr("height", height);
    tip(bands, (d) => d.key, (d) => `${share(d[0])} at ${timeFormat(d[0].data[time])}, ${share(d[d.length - 1])} at ${timeFormat(d[d.length - 1].data[time])}`);

    svg.append("g").selectAll("text").data([0, 0.5, 1]).join("text").attr("x", x).attr("y", 14).attr("text-anchor", (_, i) => ["start", "middle", "end"][i]).text(d3.format(".0%"));
    svg.append("g").selectAll("text").data(data).join("text").attr("x", left - 8).attr("y", (d, i) => y(d[time]) + (i ? 0 : 10)).attr("text-anchor", "end").text((d) => timeFormat(d[time]));

    // Each name sits where its band is widest, away from the top and bottom edges.
    const spots = layers.map((d) => {
      const steps = d3.range(top + 24, bottom - 24, 4).map((py) => {
        const t = y.invert(py), i = Math.min(d.length - 1, d3.bisector((p) => p.data[time]).left(d, t)), a = d[Math.max(0, i - 1)], b = d[i];
        const k = a === b ? 0 : (t - a.data[time]) / (b.data[time] - a.data[time]), lo = d3.interpolate(a[0], b[0])(k), hi = d3.interpolate(a[1], b[1])(k);
        return { py, lo, hi, key: d.key };
      });
      return d3.greatest(steps, (s) => s.hi - s.lo);
    }).filter((s) => x(s.hi) - x(s.lo) > 50);
    const names = svg.append("g").attr("pointer-events", "none").attr("text-anchor", "middle").selectAll("text").data(spots).join("text")
      .attr("y", (s) => s.py).attr("fill", (s) => d3.lab(color(s.key)).l < 52 ? "#fff" : theme.color.ink).attr("opacity", from(0, 1));
    names.append("tspan").attr("x", (s) => x((s.lo + s.hi) / 2)).attr("font-weight", 700).text((s) => s.key);
    names.append("tspan").attr("x", (s) => x((s.lo + s.hi) / 2)).attr("dy", 16).text((s) => d3.format(".0%")(s.hi - s.lo));
    move(names, theme.motion.duration * 1.4, 400).attr("opacity", 1);
  });
}
