/*
            _
          _/ \_        /\
     ____/     \______/  \____
        ____/\_____/\_________
*/
import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount, axisText, ids } from "./mount.js";

// data: [{ name, values: [[x, y], ...] }]
// normalize: true scales every row to its own peak, so height shows when, not how much.
export function ridgeline(target, data, { height = 480, normalize = true, sort = true, overlap = 2.3, xTicks, xFormat, labelWidth = 96, describe, ...options } = {}) {
  const peak = (row) => d3.greatest(row.values, (v) => v[1]);
  const rows = sort ? d3.sort(data, (row) => peak(row)[0]) : data;
  const tallest = d3.max(rows, (row) => peak(row)[1]);
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    const left = labelWidth, right = width - 12, top = 74, bottom = height - 28;
    const y = d3.scalePoint(rows.map((d) => d.name), [top, bottom]), rise = y.step() * overlap;
    const x = d3.scaleLinear(d3.extent(rows.flatMap((d) => d.values), (v) => v[0]), [left, right]);
    const ticks = (xTicks ?? x.ticks()).filter((_, i) => width > 520 || i % 3 === 0), hill = ids("hill");

    svg.append("defs").append("linearGradient").attr("id", hill).attr("gradientUnits", "userSpaceOnUse").attr("x1", 0).attr("x2", 0).attr("y1", -rise).attr("y2", 0)
      .selectAll("stop").data(theme.hill).join("stop").attr("offset", (_, i) => [0, 0.55, 1][i]).attr("stop-color", (c) => c);
    axisText(svg.append("g").attr("transform", `translate(0,${bottom})`).call(d3.axisBottom(x).tickValues(ticks).tickFormat(xFormat ?? null).tickSize(-(bottom - top + 20))))
      .selectAll("text").attr("y", 9).attr("text-anchor", "start");

    const h = (row) => d3.scaleLinear([0, normalize ? peak(row)[1] : tallest], [0, -rise]);
    const shape = (row, k) => { const s = h(row); return d3.area().x((v) => x(v[0])).y0(0).y1((v) => k * s(v[1])).curve(d3.curveMonotoneX)(row.values); };
    const edge = (row, k) => { const s = h(row); return d3.line().x((v) => x(v[0])).y((v) => k * s(v[1])).curve(d3.curveMonotoneX)(row.values); };
    const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (d) => `translate(0,${y(d.name)})`);
    const fill = g.append("path").attr("fill", `url(#${hill})`).attr("d", (d) => shape(d, from(0, 1)));
    const line = g.append("path").attr("fill", "none").attr("stroke", theme.color.paper).attr("stroke-width", 1.6).attr("pointer-events", "none").attr("d", (d) => edge(d, from(0, 1)));
    move(fill, (_, i) => i * theme.motion.stagger).attr("d", (d) => shape(d, 1));
    move(line, (_, i) => i * theme.motion.stagger).attr("d", (d) => edge(d, 1));
    g.append("text").attr("x", left - 10).attr("text-anchor", "end").attr("fill", theme.color.ink).text((d) => d.name);
    tip(fill, (d) => d.name, describe ?? ((d) => `Peaks at ${xFormat ? xFormat(peak(d)[0]) : peak(d)[0]}`));
  });
}
