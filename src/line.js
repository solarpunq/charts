import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount, axisText, ids } from "./mount.js";

// data: [[x, y], ...]          what happened, drawn solid
// whatIf: [{ name, values }]   what might, always drawn dotted
export function line(target, data, { height = 250, whatIf = [], format = String, xFormat = String, yMax, now = format(data[data.length - 1][1]), endWidth = 74, ...options } = {}) {
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    const left = 34, right = width - (whatIf.length ? endWidth : 14), top = 16, bottom = height - 28, last = data[data.length - 1];
    const paths = whatIf.map((s) => ({ ...s, values: [last, ...s.values] })), all = [...data, ...paths.flatMap((s) => s.values)];
    const x = d3.scaleLinear(d3.extent(all, (d) => d[0]), [left, right]), y = d3.scaleLinear([0, yMax ?? d3.max(all, (d) => d[1])], [bottom, top]);
    if (yMax == null) y.nice(3);
    const draw = d3.line((d) => x(d[0]), (d) => y(d[1])), end = y.domain()[1];

    axisText(svg.append("g").attr("transform", `translate(${left},0)`).call(d3.axisLeft(y).tickValues([0, end / 2, end]).tickFormat(format).tickSize(-(right - left)))).selectAll("text").attr("x", -8);
    svg.append("g").attr("text-anchor", "middle").selectAll("text").data([...new Set([x.domain()[0], last[0], x.domain()[1]])]).join("text").attr("x", x).attr("y", height - 8).text((d) => xFormat(d));

    if (paths.length) {
      const clip = ids("clip"), after = theme.motion.duration, reach = right - x(last[0]) + 4;
      const mask = svg.append("clipPath").attr("id", clip).append("rect").attr("x", x(last[0])).attr("height", height).attr("width", from(0, reach));
      const g = svg.append("g").attr("clip-path", `url(#${clip})`);
      if (paths.length === 2) g.append("path").attr("d", draw([...paths[0].values, ...paths[1].values.slice().reverse()]) + "Z").attr("fill", theme.color.point).attr("opacity", 0.12);
      g.selectAll(null).data(paths).join("path").attr("d", (d) => draw(d.values)).attr("fill", "none").attr("stroke", theme.color.point).attr("stroke-width", 2).attr("stroke-dasharray", "2 6").attr("stroke-linecap", "round");
      move(mask, after).attr("width", reach);
      const names = svg.append("g").attr("fill", theme.color.ink).selectAll("text").data(paths).join("text").attr("y", (d) => y(d.values[d.values.length - 1][1]) + 4).attr("opacity", from(0, 1));
      names.selectAll("tspan").data((d) => [format(d.values[d.values.length - 1][1]), d.name]).join("tspan").attr("x", right + 8).attr("dy", (_, i) => i * 15).attr("font-weight", (_, i) => i ? 400 : 700).text((d) => d);
      move(names, after * 1.8, 400).attr("opacity", 1);
    }

    const real = svg.append("path").attr("d", draw(data)).attr("pathLength", 1).attr("fill", "none").attr("stroke", theme.color.point).attr("stroke-width", 2.5).attr("stroke-linejoin", "round").attr("stroke-linecap", "round").attr("stroke-dasharray", from("1 1", null)).attr("stroke-dashoffset", from(1, 0));
    move(real).attr("stroke-dashoffset", 0);
    const dot = svg.append("circle").attr("cx", x(last[0])).attr("cy", y(last[1])).attr("fill", theme.color.point).attr("stroke", theme.color.paper).attr("stroke-width", 2).attr("r", from(0, 5));
    move(dot, theme.motion.duration * 0.8, 300).attr("r", 5);
    svg.append("text").attr("x", x(last[0]) - 6).attr("y", y(last[1]) - 12).attr("text-anchor", "end").attr("font-weight", 700).attr("fill", theme.color.ink).text(now);

    const steps = d3.rollups(all, (v) => [...new Set(v.map((d) => d[1]))], (d) => d[0]);
    tip(svg.append("g").attr("fill", "transparent").selectAll("rect").data(steps).join("rect").attr("x", (d) => x(d[0]) - 12).attr("y", top).attr("width", 24).attr("height", bottom - top),
      (d) => d[0] > last[0] ? `${xFormat(d[0])}, what if` : xFormat(d[0]), (d) => d3.sort(d[1]).map(format).join(" to "));
  });
}
