import * as d3 from "d3";
import { ridgeline, stackedArea, dotDensity, line, bar, scatter, sunburst, gantt } from "../src/index.js";
import * as sample from "./data.js";

export const demos = {
  ridge: (el, o) => ridgeline(el, sample.crops, { xTicks: d3.range(12), xFormat: (m) => sample.months[Math.floor(m) % 12], describe: (d) => `Peaks in ${sample.months[Math.floor(d3.greatest(d.values, (v) => v[1])[0])]}`, ...o }),
  stack: (el, o) => stackedArea(el, sample.work, { timeFormat: (y) => `Year ${y}`, ...o }),
  dots: (el, o) => dotDensity(el, sample.island, { caption: "2 in 3 people live along the canal", highlightText: "4,000 of 6,000 people", ...o }),
  line: (el, o) => line(el, sample.solar.past, { whatIf: sample.solar.whatIf, format: (v) => `${v}%`, yMax: 70, now: "34% today", ...o }),
  bar: (el, o) => bar(el, sample.fed, { unit: "people per plot", ...o }),
  scatter: (el, o) => scatter(el, sample.blocks, { highlight: "Elm Street", xLabel: "Garden plots per block", xUnit: "plots", yUnit: "neighbors known", ...o }),
  sun: (el, o) => sunburst(el, sample.water, { unit: "of water", ...o }),
  gantt: (el, o) => gantt(el, sample.plan, { today: sample.today, ...o }),
};

document.querySelectorAll("[data-chart]").forEach((el) => {
  const box = document.createElement("div");
  el.replaceWith(box);
  demos[el.dataset.chart](box, { label: el.getAttribute("aria-label") });
});
