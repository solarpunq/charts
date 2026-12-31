// Every colour, font and speed lives here. Change this file and all the charts follow.
export const theme = {
  color: {
    ink: "#000000",
    soft: "#5b4f63",
    rule: "#e3d7c3",
    paper: "#fff8ea",
    quiet: "#c9bfc6",
    point: "#7b5fd1",
    lavender: "#cfc6ea",
    land: "#dde5cd",
    highlight: "#f1d596",
  },
  // In this order, neighbouring colours stay apart for colourblind readers.
  series: ["#c99a3f", "#7b5fd1", "#d9735f", "#b7a2ea", "#2a9d7c"],
  hill: ["#7b5fd1", "#cdb4dc", "#f7d8cf"],
  font: "Karla, 'Avenir Next', sans-serif",
  size: 13,
  motion: { duration: 1100, stagger: 70 },
};
