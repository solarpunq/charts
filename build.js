// Makes dist/solarpunq-charts.js, for pages that load D3 from a script tag.
import { build } from "esbuild";

const d3FromPage = {
  name: "d3-from-page",
  setup(b) {
    b.onResolve({ filter: /^d3$/ }, () => ({ path: "d3", namespace: "page" }));
    b.onLoad({ filter: /.*/, namespace: "page" }, () => ({ contents: "module.exports = window.d3" }));
  },
};

const [entry = "src/index.js", out = "dist/solarpunq-charts.js"] = process.argv.slice(2);
await build({ entryPoints: [entry], outfile: out, bundle: true, format: "iife", globalName: "solarpunq", target: "es2020", charset: "utf8", plugins: [d3FromPage] });
