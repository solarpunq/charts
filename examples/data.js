// All of this is made up.
import * as d3 from "d3";

export const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const hump = (x, [peak, width, height = 1]) => height * Math.exp(-((x - peak) ** 2) / (2 * width ** 2));
export const crops = Object.entries({
  Citrus: [[0.7, 0.75], [11.9, 0.6, 0.7]], Kale: [[2, 0.8], [10.9, 0.8, 0.6]], Asparagus: [[3.7, 0.42]], Peas: [[4.6, 0.5]], Strawberries: [[5.2, 0.45]],
  Cherries: [[5.9, 0.32]], Blueberries: [[6.5, 0.5]], Zucchini: [[7, 0.8]], Tomatoes: [[7.7, 0.75]], Corn: [[8.1, 0.42]], Peppers: [[8.6, 0.7]],
  Apples: [[9.4, 0.7]], Squash: [[9.9, 0.75]], Mushrooms: [[10.5, 0.55], [4.1, 0.5, 0.5]],
}).map(([name, humps]) => ({ name, values: d3.range(0, 12.01, 0.1).map((x) => [x, d3.sum(humps, (h) => hump(x, h))]) }));

export const work = [
  { year: 1, Farming: 46, Building: 34, Repair: 10, Art: 4, Care: 6 },
  { year: 10, Farming: 40, Building: 31, Repair: 13, Art: 6, Care: 10 },
  { year: 20, Farming: 30, Building: 27, Repair: 17, Art: 11, Care: 15 },
  { year: 30, Farming: 22, Building: 20, Repair: 20, Art: 17, Care: 21 },
  { year: 40, Farming: 16, Building: 14, Repair: 20, Art: 24, Care: 26 },
  { year: 50, Farming: 12, Building: 11, Repair: 17, Art: 31, Care: 29 },
];

// An invented island: 600 dots, exactly 400 of them inside the band along the canal.
export const island = (() => {
  const random = d3.randomLcg(0.41), normal = d3.randomNormal.source(random)(0, 1), canal = [[22, 32], [36, 53], [54, 41], [68, 33], [78, 49]];
  const away = (x, y) => d3.min(d3.pairs(canal), ([a, b]) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy);
  });
  const coast = d3.range(120).map((i) => { const a = -i / 60 * Math.PI, r = 1 + 0.06 * Math.sin(3 * a + 1) + 0.05 * Math.cos(5 * a) + 0.015 * Math.sin(17 * a); return [50 + 44 * r * Math.cos(a), 43 + 37 * r * Math.sin(a)]; });
  const towns = { in: [[22, 33, 2.6], [37, 51, 3], [55, 41, 2.4], [77, 47, 2.8]], out: [[52, 18, 2.2], [35, 21, 1.8], [60, 64, 2.4], [30, 68, 1.6]] }, left = { in: 400, out: 200 }, dots = [];
  while (left.in + left.out) {
    const side = random() < left.in / (left.in + left.out) ? "in" : "out", t = towns[side][Math.floor(random() * 4)], loose = random() < (side === "in" ? 0.25 : 0.5);
    const x = loose ? random() * 100 : t[0] + normal() * t[2], y = loose ? random() * 86 : t[1] + normal() * t[2], d = away(x, y);
    if (((x - 50) / 40) ** 2 + ((y - 43) / 32) ** 2 <= 1 && (side === "in" ? d < 6.4 : d > 7.8)) { dots.push([x, y]); left[side]--; }
  }
  const n = 4, band = d3.contours().size([100 * n, 86 * n]).thresholds([-7])(d3.range(100 * 86 * n * n).map((i) => -away((i % (100 * n) + 0.5) / n, (Math.floor(i / (100 * n)) + 0.5) / n)))[0];
  return {
    region: { type: "Polygon", coordinates: [[...coast, coast[0]]] },
    highlight: { type: band.type, coordinates: band.coordinates.map((p) => p.map((ring) => ring.map((q) => [q[0] / n, q[1] / n]))) },
    dots,
  };
})();

export const solar = {
  past: d3.zip(d3.range(2019, 2027), [12, 14, 15, 19, 22, 24, 30, 34]),
  whatIf: [{ name: "if funded", values: [[2027, 43], [2028, 53], [2029, 64]] }, { name: "if not", values: [[2027, 35], [2028, 38], [2029, 40]] }],
};

export const fed = [["Potatoes", 41], ["Beans", 33], ["Squash", 24], ["Kale", 15], ["Berries", 6]].map(([name, value]) => ({ name, value }));

export const blocks = [[4, 9], [7, 14], [9, 11], [12, 19], [15, 17], [17, 25], [20, 22], [22, 30], [25, 27], [28, 35], [31, 32], [33, 41], [36, 38], [39, 45], [34, 16]]
  .map(([x, y], i) => ({ name: i === 14 ? "Elm Street" : `Block ${i + 1}`, x, y }));

export const water = { name: "Water", children: [
  { name: "Fields", children: [{ name: "Beans", value: 20 }, { name: "Squash", value: 15 }, { name: "Kale", value: 10 }] },
  { name: "Homes", children: [{ name: "Kitchens", value: 19 }, { name: "Baths", value: 14 }] },
  { name: "Wetland", children: [{ name: "Ponds", value: 13 }, { name: "Reeds", value: 9 }] },
] };

const month = (m) => new Date(2027, m, 1);
export const plan = [["Canals", 0, 3, 1], ["Seed dome", 2, 5, 1], ["Rooftop solar", 4, 8, 0.5], ["Orchard", 5, 10, 0.2], ["Library", 8, 12, 0]]
  .map(([name, a, b, done]) => ({ name, start: month(a), end: month(b), done }));
export const today = month(6);
