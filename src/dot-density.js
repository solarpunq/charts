import * as d3 from "d3";
import { theme } from "./theme.js";
import { mount } from "./mount.js";

// data: { region: GeoJSON, dots: [[x, y], ...], highlight?: GeoJSON }
// For real places, pass a D3 projection. Without one, x and y are used as they are.
export function dotDensity(target, { region, dots, highlight }, { height = 340, projection = d3.geoIdentity(), caption, highlightText = "", radius = 1.7, ...options } = {}) {
  return mount(target, { height, ...options }, ({ svg, width, move, from, tip }) => {
    projection.fitExtent([[6, 6], [width - 6, height - (caption ? 36 : 6)]], region);
    const path = d3.geoPath(projection), wait = theme.motion.duration * 1.5;
    svg.append("path").datum(region).attr("d", path).attr("fill", theme.color.land).attr("stroke", theme.color.ink).attr("stroke-width", 1.5);
    if (highlight) {
      const lit = svg.append("path").datum(highlight).attr("d", path).attr("fill", theme.color.highlight).attr("stroke", theme.color.ink).attr("stroke-width", 1.5).attr("opacity", from(0, 1));
      move(lit, wait, 600).attr("opacity", 1);
      if (highlightText) tip(lit, () => highlightText, () => "");
    }
    const people = svg.append("g").attr("fill", theme.color.point).attr("pointer-events", "none").selectAll("circle").data(dots).join("circle")
      .attr("transform", (d) => `translate(${projection(d)})`).attr("r", from(0, radius));
    move(people, (_, i) => (i / dots.length) * wait, 250).attr("r", radius);
    if (caption) move(svg.append("text").attr("x", width / 2).attr("y", height - 6).attr("text-anchor", "middle").attr("font-weight", 700).attr("fill", theme.color.ink).attr("opacity", from(0, 1)).text(caption), wait, 600).attr("opacity", 1);
  });
}
