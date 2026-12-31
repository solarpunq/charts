var solarpunq = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // page:d3
  var require_d3 = __commonJS({
    "page:d3"(exports, module) {
      module.exports = window.d3;
    }
  });

  // src/index.js
  var index_exports = {};
  __export(index_exports, {
    bar: () => bar,
    dotDensity: () => dotDensity,
    gantt: () => gantt,
    line: () => line3,
    ridgeline: () => ridgeline,
    scatter: () => scatter,
    stackedArea: () => stackedArea,
    sunburst: () => sunburst,
    theme: () => theme
  });

  // src/theme.js
  var theme = {
    color: {
      ink: "#000000",
      soft: "#5b4f63",
      rule: "#e3d7c3",
      paper: "#fff8ea",
      quiet: "#c9bfc6",
      point: "#7b5fd1",
      lavender: "#cfc6ea",
      land: "#dde5cd",
      highlight: "#f1d596"
    },
    // In this order, neighbouring colours stay apart for colourblind readers.
    series: ["#c99a3f", "#7b5fd1", "#d9735f", "#b7a2ea", "#2a9d7c"],
    hill: ["#7b5fd1", "#cdb4dc", "#f7d8cf"],
    font: "Karla, 'Avenir Next', sans-serif",
    size: 13,
    motion: { duration: 1100, stagger: 70 }
  };

  // src/ridgeline.js
  var d32 = __toESM(require_d3(), 1);

  // src/mount.js
  var d3 = __toESM(require_d3(), 1);
  var still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tip;
  function tooltip() {
    if (!tip) {
      tip = d3.select(document.body).append("div").attr("role", "status").style("position", "fixed").style("z-index", 9).style("pointer-events", "none").style("display", "none").style("max-width", "260px").style("padding", "7px 11px").style("border-radius", "10px").style("background", "#000").style("color", "#faf0dc").style("font", `14px/1.3 ${theme.font}`);
      tip.append("b").style("color", "#eec37c").style("margin-right", "6px");
      tip.append("span");
      addEventListener("scroll", () => tip.style("display", "none"), { passive: true });
    }
    return tip;
  }
  function mount(target, options, draw) {
    const root = d3.select(target);
    if (root.empty()) throw new Error(`solarpunq charts: nothing found for ${target}`);
    const { height = 260, title, subtitle, source, note, label = title } = options;
    root.selectAll("*").remove();
    if (title) root.append("h3").text(title);
    if (subtitle) root.append("p").text(subtitle);
    const svg = root.append("svg").attr("role", "img").attr("aria-label", label ?? null).attr("height", height).style("display", "block").style("width", "100%").style("font", `${theme.size}px ${theme.font}`).style("fill", theme.color.soft);
    if (source) root.append("p").text(`Source: ${source}`);
    if (note) root.append("p").text(`* ${note}`);
    let seen = false, last = 0;
    const node = svg.node();
    const render = (animate) => {
      const width = node.clientWidth;
      if (!width) return;
      last = width;
      svg.selectAll("*").interrupt().remove();
      svg.attr("viewBox", [0, 0, width, height]);
      draw({
        svg,
        width,
        height,
        // A transition when the chart is arriving, the plain selection when it is only being resized.
        move: (sel, delay = 0, duration = theme.motion.duration) => animate ? sel.transition().delay(delay).duration(duration).ease(d3.easeCubicOut) : sel,
        from: (value, end) => animate ? value : end,
        tip: (sel, name, text) => sel.on("pointermove pointerdown", (event, d) => {
          const box = tooltip().style("display", "block");
          box.select("b").text(name(d));
          box.select("span").text(text(d));
          const w = box.node().offsetWidth;
          box.style("left", `${Math.max(8, Math.min(innerWidth - w - 8, event.clientX - w / 2))}px`).style("top", `${Math.max(8, event.clientY - 48)}px`);
        }).on("pointerleave", () => tooltip().style("display", "none"))
      });
    };
    const watch = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen) {
        seen = true;
        watch.disconnect();
        render(!still());
      }
    }, { threshold: 0.25 });
    const size = new ResizeObserver(() => {
      if (seen && node.clientWidth !== last) render(false);
    });
    watch.observe(node);
    size.observe(node);
    return { svg: node, replay: () => {
      seen = true;
      render(!still());
    }, destroy: () => {
      watch.disconnect();
      size.disconnect();
      root.selectAll("*").remove();
    } };
  }
  var ids = /* @__PURE__ */ (() => {
    let n = 0;
    return (name) => `solarpunq-${name}-${++n}`;
  })();
  function axisText(sel) {
    sel.select(".domain").remove();
    sel.selectAll("line").attr("stroke", theme.color.rule);
    sel.selectAll("text").attr("fill", theme.color.soft).attr("font-family", theme.font).attr("font-size", theme.size);
    return sel;
  }

  // src/ridgeline.js
  function ridgeline(target, data, { height = 480, normalize = true, sort: sort4 = true, overlap = 2.3, xTicks, xFormat, labelWidth = 96, describe, ...options } = {}) {
    const peak = (row) => d32.greatest(row.values, (v) => v[1]);
    const rows = sort4 ? d32.sort(data, (row) => peak(row)[0]) : data;
    const tallest = d32.max(rows, (row) => peak(row)[1]);
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      const left = labelWidth, right = width - 12, top = 74, bottom = height - 28;
      const y = d32.scalePoint(rows.map((d) => d.name), [top, bottom]), rise = y.step() * overlap;
      const x = d32.scaleLinear(d32.extent(rows.flatMap((d) => d.values), (v) => v[0]), [left, right]);
      const ticks = (xTicks ?? x.ticks()).filter((_, i) => width > 520 || i % 3 === 0), hill = ids("hill");
      svg.append("defs").append("linearGradient").attr("id", hill).attr("gradientUnits", "userSpaceOnUse").attr("x1", 0).attr("x2", 0).attr("y1", -rise).attr("y2", 0).selectAll("stop").data(theme.hill).join("stop").attr("offset", (_, i) => [0, 0.55, 1][i]).attr("stop-color", (c) => c);
      axisText(svg.append("g").attr("transform", `translate(0,${bottom})`).call(d32.axisBottom(x).tickValues(ticks).tickFormat(xFormat ?? null).tickSize(-(bottom - top + 20)))).selectAll("text").attr("y", 9).attr("text-anchor", "start");
      const h = (row) => d32.scaleLinear([0, normalize ? peak(row)[1] : tallest], [0, -rise]);
      const shape = (row, k) => {
        const s = h(row);
        return d32.area().x((v) => x(v[0])).y0(0).y1((v) => k * s(v[1])).curve(d32.curveMonotoneX)(row.values);
      };
      const edge = (row, k) => {
        const s = h(row);
        return d32.line().x((v) => x(v[0])).y((v) => k * s(v[1])).curve(d32.curveMonotoneX)(row.values);
      };
      const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (d) => `translate(0,${y(d.name)})`);
      const fill = g.append("path").attr("fill", `url(#${hill})`).attr("d", (d) => shape(d, from(0, 1)));
      const line4 = g.append("path").attr("fill", "none").attr("stroke", theme.color.paper).attr("stroke-width", 1.6).attr("pointer-events", "none").attr("d", (d) => edge(d, from(0, 1)));
      move(fill, (_, i) => i * theme.motion.stagger).attr("d", (d) => shape(d, 1));
      move(line4, (_, i) => i * theme.motion.stagger).attr("d", (d) => edge(d, 1));
      g.append("text").attr("x", left - 10).attr("text-anchor", "end").attr("fill", theme.color.ink).text((d) => d.name);
      tip2(fill, (d) => d.name, describe ?? ((d) => `Peaks at ${xFormat ? xFormat(peak(d)[0]) : peak(d)[0]}`));
    });
  }

  // src/stacked-area.js
  var d33 = __toESM(require_d3(), 1);
  function stackedArea(target, data, { height = 340, time = "year", keys = Object.keys(data[0]).filter((k) => k !== time), colors = theme.series, timeFormat: timeFormat2 = String, labelWidth = 52, ...options } = {}) {
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      const left = labelWidth, right = width - 14, top = 24, bottom = height - 10;
      const x = d33.scaleLinear([0, 1], [left, right]), y = d33.scaleLinear(d33.extent(data, (d) => d[time]), [top, bottom]);
      const layers = d33.stack().keys(keys).offset(d33.stackOffsetExpand)(data), color = d33.scaleOrdinal(keys, colors), clip = ids("clip");
      const share = (p) => d33.format(".0%")(p[1] - p[0]);
      const area3 = d33.area().y((p) => y(p.data[time])).x0((p) => x(p[0])).x1((p) => x(p[1])).curve(d33.curveMonotoneY);
      const mask = svg.append("clipPath").attr("id", clip).append("rect").attr("width", width).attr("height", from(0, height));
      const bands = svg.append("g").attr("clip-path", `url(#${clip})`).selectAll("path").data(layers).join("path").attr("d", area3).attr("fill", (d) => color(d.key)).attr("stroke", theme.color.paper).attr("stroke-width", 2);
      move(mask, 0, theme.motion.duration * 1.6).attr("height", height);
      tip2(bands, (d) => d.key, (d) => `${share(d[0])} at ${timeFormat2(d[0].data[time])}, ${share(d[d.length - 1])} at ${timeFormat2(d[d.length - 1].data[time])}`);
      svg.append("g").selectAll("text").data([0, 0.5, 1]).join("text").attr("x", x).attr("y", 14).attr("text-anchor", (_, i) => ["start", "middle", "end"][i]).text(d33.format(".0%"));
      svg.append("g").selectAll("text").data(data).join("text").attr("x", left - 8).attr("y", (d, i) => y(d[time]) + (i ? 0 : 10)).attr("text-anchor", "end").text((d) => timeFormat2(d[time]));
      const spots = layers.map((d) => {
        const steps = d33.range(top + 24, bottom - 24, 4).map((py) => {
          const t = y.invert(py), i = Math.min(d.length - 1, d33.bisector((p) => p.data[time]).left(d, t)), a = d[Math.max(0, i - 1)], b = d[i];
          const k = a === b ? 0 : (t - a.data[time]) / (b.data[time] - a.data[time]), lo = d33.interpolate(a[0], b[0])(k), hi = d33.interpolate(a[1], b[1])(k);
          return { py, lo, hi, key: d.key };
        });
        return d33.greatest(steps, (s) => s.hi - s.lo);
      }).filter((s) => x(s.hi) - x(s.lo) > 50);
      const names = svg.append("g").attr("pointer-events", "none").attr("text-anchor", "middle").selectAll("text").data(spots).join("text").attr("y", (s) => s.py).attr("fill", (s) => d33.lab(color(s.key)).l < 52 ? "#fff" : theme.color.ink).attr("opacity", from(0, 1));
      names.append("tspan").attr("x", (s) => x((s.lo + s.hi) / 2)).attr("font-weight", 700).text((s) => s.key);
      names.append("tspan").attr("x", (s) => x((s.lo + s.hi) / 2)).attr("dy", 16).text((s) => d33.format(".0%")(s.hi - s.lo));
      move(names, theme.motion.duration * 1.4, 400).attr("opacity", 1);
    });
  }

  // src/dot-density.js
  var d34 = __toESM(require_d3(), 1);
  function dotDensity(target, { region, dots, highlight }, { height = 340, projection = d34.geoIdentity(), caption, highlightText = "", radius = 1.7, ...options } = {}) {
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      projection.fitExtent([[6, 6], [width - 6, height - (caption ? 36 : 6)]], region);
      const path = d34.geoPath(projection), wait = theme.motion.duration * 1.5;
      svg.append("path").datum(region).attr("d", path).attr("fill", theme.color.land).attr("stroke", theme.color.ink).attr("stroke-width", 1.5);
      if (highlight) {
        const lit = svg.append("path").datum(highlight).attr("d", path).attr("fill", theme.color.highlight).attr("stroke", theme.color.ink).attr("stroke-width", 1.5).attr("opacity", from(0, 1));
        move(lit, wait, 600).attr("opacity", 1);
        if (highlightText) tip2(lit, () => highlightText, () => "");
      }
      const people = svg.append("g").attr("fill", theme.color.point).attr("pointer-events", "none").selectAll("circle").data(dots).join("circle").attr("transform", (d) => `translate(${projection(d)})`).attr("r", from(0, radius));
      move(people, (_, i) => i / dots.length * wait, 250).attr("r", radius);
      if (caption) move(svg.append("text").attr("x", width / 2).attr("y", height - 6).attr("text-anchor", "middle").attr("font-weight", 700).attr("fill", theme.color.ink).attr("opacity", from(0, 1)).text(caption), wait, 600).attr("opacity", 1);
    });
  }

  // src/line.js
  var d35 = __toESM(require_d3(), 1);
  function line3(target, data, { height = 250, whatIf = [], format: format4 = String, xFormat = String, yMax, now = format4(data[data.length - 1][1]), endWidth = 74, ...options } = {}) {
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      const left = 34, right = width - (whatIf.length ? endWidth : 14), top = 16, bottom = height - 28, last = data[data.length - 1];
      const paths = whatIf.map((s) => ({ ...s, values: [last, ...s.values] })), all = [...data, ...paths.flatMap((s) => s.values)];
      const x = d35.scaleLinear(d35.extent(all, (d) => d[0]), [left, right]), y = d35.scaleLinear([0, yMax ?? d35.max(all, (d) => d[1])], [bottom, top]);
      if (yMax == null) y.nice(3);
      const draw = d35.line((d) => x(d[0]), (d) => y(d[1])), end = y.domain()[1];
      axisText(svg.append("g").attr("transform", `translate(${left},0)`).call(d35.axisLeft(y).tickValues([0, end / 2, end]).tickFormat(format4).tickSize(-(right - left)))).selectAll("text").attr("x", -8);
      svg.append("g").attr("text-anchor", "middle").selectAll("text").data([.../* @__PURE__ */ new Set([x.domain()[0], last[0], x.domain()[1]])]).join("text").attr("x", x).attr("y", height - 8).text((d) => xFormat(d));
      if (paths.length) {
        const clip = ids("clip"), after = theme.motion.duration, reach = right - x(last[0]) + 4;
        const mask = svg.append("clipPath").attr("id", clip).append("rect").attr("x", x(last[0])).attr("height", height).attr("width", from(0, reach));
        const g = svg.append("g").attr("clip-path", `url(#${clip})`);
        if (paths.length === 2) g.append("path").attr("d", draw([...paths[0].values, ...paths[1].values.slice().reverse()]) + "Z").attr("fill", theme.color.point).attr("opacity", 0.12);
        g.selectAll(null).data(paths).join("path").attr("d", (d) => draw(d.values)).attr("fill", "none").attr("stroke", theme.color.point).attr("stroke-width", 2).attr("stroke-dasharray", "2 6").attr("stroke-linecap", "round");
        move(mask, after).attr("width", reach);
        const names = svg.append("g").attr("fill", theme.color.ink).selectAll("text").data(paths).join("text").attr("y", (d) => y(d.values[d.values.length - 1][1]) + 4).attr("opacity", from(0, 1));
        names.selectAll("tspan").data((d) => [format4(d.values[d.values.length - 1][1]), d.name]).join("tspan").attr("x", right + 8).attr("dy", (_, i) => i * 15).attr("font-weight", (_, i) => i ? 400 : 700).text((d) => d);
        move(names, after * 1.8, 400).attr("opacity", 1);
      }
      const real = svg.append("path").attr("d", draw(data)).attr("pathLength", 1).attr("fill", "none").attr("stroke", theme.color.point).attr("stroke-width", 2.5).attr("stroke-linejoin", "round").attr("stroke-linecap", "round").attr("stroke-dasharray", from("1 1", null)).attr("stroke-dashoffset", from(1, 0));
      move(real).attr("stroke-dashoffset", 0);
      const dot = svg.append("circle").attr("cx", x(last[0])).attr("cy", y(last[1])).attr("fill", theme.color.point).attr("stroke", theme.color.paper).attr("stroke-width", 2).attr("r", from(0, 5));
      move(dot, theme.motion.duration * 0.8, 300).attr("r", 5);
      svg.append("text").attr("x", x(last[0]) - 6).attr("y", y(last[1]) - 12).attr("text-anchor", "end").attr("font-weight", 700).attr("fill", theme.color.ink).text(now);
      const steps = d35.rollups(all, (v) => [...new Set(v.map((d) => d[1]))], (d) => d[0]);
      tip2(
        svg.append("g").attr("fill", "transparent").selectAll("rect").data(steps).join("rect").attr("x", (d) => x(d[0]) - 12).attr("y", top).attr("width", 24).attr("height", bottom - top),
        (d) => d[0] > last[0] ? `${xFormat(d[0])}, what if` : xFormat(d[0]),
        (d) => d35.sort(d[1]).map(format4).join(" to ")
      );
    });
  }

  // src/bar.js
  var d36 = __toESM(require_d3(), 1);
  function bar(target, data, { height = 250, highlight, sort: sort4 = true, format: format4 = String, unit = "", labelWidth = 76, ...options } = {}) {
    const rows = sort4 ? d36.sort(data, (d) => -d.value) : data, point = highlight ?? d36.greatest(rows, (d) => d.value).name;
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      const x = d36.scaleLinear([0, d36.max(rows, (d) => d.value)], [0, width - labelWidth - 40]), y = d36.scaleBand(rows.map((d) => d.name), [8, height - 8]), thick = Math.min(22, y.bandwidth() * 0.7);
      const shape = (w) => {
        const r = Math.min(4, w);
        return `M0 0H${w - r}q${r} 0 ${r} ${r}v${thick - 2 * r}q0 ${r} ${-r} ${r}H0Z`;
      };
      const g = svg.append("g").selectAll("g").data(rows).join("g").attr("transform", (d) => `translate(${labelWidth},${y(d.name) + (y.bandwidth() - thick) / 2})`), wait = (_, i) => i * theme.motion.stagger * 1.5;
      const bars = g.append("path").attr("fill", (d) => d.name === point ? theme.color.point : theme.color.quiet).attr("d", (d) => shape(from(0, x(d.value))));
      move(bars, wait).attr("d", (d) => shape(x(d.value)));
      const label = g.append("text").attr("y", thick / 2).attr("dy", "0.35em").attr("fill", theme.color.ink).attr("font-weight", (d) => d.name === point ? 700 : 400).text((d) => format4(d.value)).attr("x", (d) => from(8, x(d.value) + 8));
      move(label, wait).attr("x", (d) => x(d.value) + 8);
      g.append("text").attr("x", -10).attr("y", thick / 2).attr("dy", "0.35em").attr("text-anchor", "end").attr("fill", theme.color.ink).text((d) => d.name);
      tip2(bars, (d) => d.name, (d) => `${format4(d.value)} ${unit}`);
    });
  }

  // src/scatter.js
  var d37 = __toESM(require_d3(), 1);
  function scatter(target, data, { height = 250, highlight, trend = true, xLabel = "", xUnit = "", yUnit = "", ...options } = {}) {
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      const left = 34, right = width - 14, top = 14, bottom = height - (xLabel ? 42 : 24);
      const x = d37.scaleLinear([0, d37.max(data, (d) => d.x) * 1.05], [left, right]), y = d37.scaleLinear([0, d37.max(data, (d) => d.y)], [bottom, top]).nice(2);
      axisText(svg.append("g").attr("transform", `translate(${left},0)`).call(d37.axisLeft(y).ticks(2).tickSize(-(right - left)))).selectAll("text").attr("x", -8);
      axisText(svg.append("g").attr("transform", `translate(0,${bottom})`).call(d37.axisBottom(x).ticks(3).tickSize(0))).selectAll("text").attr("y", 9);
      if (xLabel) svg.append("text").attr("x", (left + right) / 2).attr("y", height - 5).attr("text-anchor", "middle").text(xLabel);
      if (trend) {
        const fit = data.filter((d) => d.name !== highlight), mx = d37.mean(fit, (d) => d.x), my = d37.mean(fit, (d) => d.y);
        const slope = d37.sum(fit, (d) => (d.x - mx) * (d.y - my)) / d37.sum(fit, (d) => (d.x - mx) ** 2), at = (v) => my + slope * (v - mx), [a, b] = d37.extent(fit, (d) => d.x);
        const l = svg.append("line").attr("stroke", theme.color.soft).attr("stroke-width", 1.5).attr("stroke-dasharray", "6 4").attr("x1", x(a)).attr("y1", y(at(a))).attr("x2", x(from(a, b))).attr("y2", y(at(from(a, b))));
        move(l, theme.motion.duration).attr("x2", x(b)).attr("y2", y(at(b)));
        tip2(l, () => "Trend", () => highlight ? `Without ${highlight}` : "All points");
      }
      const dots = svg.append("g").attr("stroke", theme.color.paper).attr("stroke-width", 2).selectAll("circle").data(data).join("circle").attr("cx", (d) => x(d.x)).attr("cy", (d) => y(d.y)).attr("fill", (d) => d.name === highlight ? theme.color.point : theme.color.quiet).attr("r", from(0, 5.5));
      move(dots, (_, i) => i * theme.motion.stagger, 400).attr("r", 5.5);
      tip2(dots, (d) => d.name, (d) => `${d.x} ${xUnit}, ${d.y} ${yUnit}`);
      svg.append("g").attr("pointer-events", "none").selectAll("text").data(data.filter((d) => d.name === highlight)).join("text").attr("x", (d) => x(d.x)).attr("y", (d) => y(d.y) + 22).attr("text-anchor", "middle").attr("font-weight", 700).attr("fill", theme.color.ink).text((d) => d.name);
    });
  }

  // src/sunburst.js
  var d38 = __toESM(require_d3(), 1);
  function sunburst(target, data, { height = 290, colors = ["#7b5fd1", "#c99a3f", "#6d7f55", "#d9735f"], unit = "", ...options } = {}) {
    const tree = d38.hierarchy(data).sum((d) => d.value ?? 0).sort((a, b) => b.value - a.value), share = (d) => d38.format(".0%")(d.value / tree.value);
    const top = (d) => {
      while (d.depth > 1) d = d.parent;
      return d.data.name;
    };
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      const R = Math.min(height, width) / 2 - 6, inner = R * 0.27, mid = R * 0.72;
      const nodes = d38.partition().size([2 * Math.PI, 1])(tree).descendants().slice(1), color = d38.scaleOrdinal(tree.children.map((d) => d.data.name), colors);
      const arc2 = (k) => d38.arc().startAngle((d) => d.x0 * k).endAngle((d) => d.x1 * k).innerRadius((d) => d.depth === 1 ? inner : mid + 2 + (d.depth - 2) * (R - mid) / (tree.height - 1 || 1)).outerRadius((d) => d.depth === 1 ? mid : mid + (d.depth - 1) * (R - mid) / (tree.height - 1 || 1));
      const g = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);
      const slices = g.selectAll("path").data(nodes).join("path").attr("fill", (d) => color(top(d))).attr("fill-opacity", (d) => d.depth === 1 ? 1 : 0.5).attr("stroke", theme.color.paper).attr("stroke-width", 2).attr("d", arc2(1));
      const spin = move(slices, (d) => (d.depth - 1) * 500);
      if (spin !== slices) {
        slices.attr("d", arc2(0));
        spin.attrTween("d", (d) => (t) => arc2(t)(d));
      }
      tip2(slices, (d) => d.data.name, (d) => `${share(d)} ${unit}${d.depth > 1 ? `, part of ${d.parent.data.name}` : ""}`);
      const names = g.append("g").attr("pointer-events", "none").attr("text-anchor", "middle").selectAll("text").data(nodes.filter((d) => d.depth === 1 && d.x1 - d.x0 > 0.6)).join("text").attr("transform", (d) => {
        const a = (d.x0 + d.x1) / 2, r = (inner + mid) / 2;
        return `translate(${r * Math.sin(a)},${-r * Math.cos(a)})`;
      }).attr("fill", (d) => d38.lab(color(d.data.name)).l < 52 ? "#fff" : theme.color.ink).attr("opacity", from(0, 1));
      names.append("tspan").attr("x", 0).attr("font-weight", 700).text((d) => d.data.name);
      names.append("tspan").attr("x", 0).attr("dy", 16).text(share);
      move(names, theme.motion.duration, 400).attr("opacity", 1);
    });
  }

  // src/gantt.js
  var d39 = __toESM(require_d3(), 1);
  function gantt(target, data, { height = 290, today, labelWidth = 96, tickFormat = d39.timeFormat("%b"), ...options } = {}) {
    return mount(target, { height, ...options }, ({ svg, width, move, from, tip: tip2 }) => {
      const top = 30, bottom = height - 28, x = d39.scaleTime([d39.min(data, (d) => d.start), d39.max(data, (d) => d.end)], [labelWidth, width - 12]);
      const y = d39.scaleBand(data.map((d) => d.name), [top, bottom]), thick = 20, day = d39.timeFormat("%b %-d"), long = (d) => x(d.end) - x(d.start);
      axisText(svg.append("g").attr("transform", `translate(0,${bottom})`).call(d39.axisBottom(x).ticks(4).tickFormat(tickFormat).tickSize(-(bottom - top)))).selectAll("text").attr("y", 9).attr("text-anchor", "start").attr("display", (d) => x(d) > width - 40 ? "none" : null);
      const g = svg.append("g").selectAll("g").data(data).join("g").attr("transform", (d) => `translate(${x(d.start)},${y(d.name) + (y.bandwidth() - thick) / 2})`), wait = (_, i) => i * theme.motion.stagger * 2;
      const add = (list, fill, w) => {
        const r = list.append("rect").attr("height", thick).attr("rx", thick / 2).attr("fill", fill).attr("width", (d) => from(0, w(d)));
        move(r, wait).attr("width", w);
      };
      add(g, theme.color.lavender, long);
      add(g.filter((d) => d.done > 0), theme.color.point, (d) => Math.max(thick, long(d) * d.done));
      tip2(g, (d) => d.name, (d) => `${day(d.start)} to ${day(d.end)}, ${d39.format(".0%")(d.done)} done`);
      svg.append("g").selectAll("text").data(data).join("text").attr("x", labelWidth - 10).attr("y", (d) => y(d.name) + y.bandwidth() / 2).attr("dy", "0.35em").attr("text-anchor", "end").attr("fill", theme.color.ink).text((d) => d.name);
      if (today) {
        svg.append("line").attr("x1", x(today)).attr("x2", x(today)).attr("y1", top - 6).attr("y2", bottom).attr("stroke", theme.color.ink).attr("stroke-width", 1.5).attr("pointer-events", "none");
        svg.append("text").attr("x", x(today)).attr("y", top - 12).attr("text-anchor", "middle").attr("font-weight", 700).attr("fill", theme.color.ink).text("Today");
      }
    });
  }
  return __toCommonJS(index_exports);
})();
