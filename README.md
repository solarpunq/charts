# Solarpunq charts

D3 charts in the Solarpunq style.

**The machine does what should be repeatable.**  
**The human does what should be singular.**

## Charts

| Chart | Use it for |
| --- | --- |
| `ridgeline` | Many things rising and fading over time |
| `stackedArea` | How a whole gets re-divided over time |
| `dotDensity` | Where people are |
| `line` | Change over time, with a dotted what-if |
| `bar` | Comparing amounts |
| `scatter` | How two things relate |
| `sunburst` | Parts inside parts |
| `gantt` | Work over time |

## See them

```sh
git clone https://github.com/solarpunq/charts
cd charts
npm start
```

Then open the address it prints. All the data in the examples is made up.

## Use one

With a script tag, using the file in `dist`:

```html
<div id="chart"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js"></script>
<script src="solarpunq-charts.js"></script>
<script>
  solarpunq.bar("#chart", [
    { name: "Potatoes", value: 41 },
    { name: "Beans", value: 33 },
  ], {
    title: "Which crop feeds the most people?",
    subtitle: "People fed per plot",
    source: "Made-up numbers",
  });
</script>
```

Every chart takes a place to draw, some data and some options. The shape of the data is written at the top of each file in `src`, and there is a working example of each one in `examples`.

These options work on all of them: `title`, `subtitle`, `source`, `note` (the asterisk), `height` and `label` (a description for screen readers).

## Make it yours

Colors, type and motion are all in `src/theme.js`. Change that file and every chart follows.

## House rules

- The title is a question.
- Real data is solid. A what-if is dotted.
- Quiet colors first, one color for the point.
- The source goes on the chart.
- Draw once, then hold still.

## Who does what

AI writes the code. Sometimes it writes the comments too. Any poems are by solarpunq.
