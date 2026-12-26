const size = 440;
const center = size / 2;
const innerRadius = 58;
const ringGap = 19;
const labelRadius = 204;
const secondsPerTurn = 16;
const emptyWeeksAtTop = 2;

const levels = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};
const thickness = [0, 8, 11, 14, 17];

const themes = {
  light: { ink: "#59636e", ring: "#d1d9e0", beam: "#7c3aed", blips: ["#a57ff5", "#8250e6", "#5f2bc4", "#3b1486"] },
  dark: { ink: "#9198a1", ring: "#2a313c", beam: "#a78bfa", blips: ["#6d4bc9", "#8f6cf0", "#b79dff", "#e2d8ff"] },
};

const round = (value) => Math.round(value * 100) / 100;

function point(radius, degrees) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return `${round(center + radius * Math.cos(radians))} ${round(center + radius * Math.sin(radians))}`;
}

const arc = (radius, from, to) => `M${point(radius, from)}A${radius} ${radius} 0 0 1 ${point(radius, to)}`;

const ringRadius = (weekday) => innerRadius + weekday * ringGap;

function drawWeek(week, index, step) {
  const start = (index + emptyWeeksAtTop / 2) * step;
  const blips = week.contributionDays
    .filter((day) => levels[day.contributionLevel] > 0)
    .map((day) => {
      const level = levels[day.contributionLevel];
      return `<path class="l${level}" d="${arc(ringRadius(day.weekday), round(start + step * 0.1), round(start + step * 0.9))}"/>`;
    });
  if (blips.length === 0) return "";
  const reached = ((start + step / 2) / 360) * secondsPerTurn;
  return `<g class="week" style="animation-delay:${round(reached - secondsPerTurn)}s">${blips.join("")}</g>`;
}

function drawMonth(week, index, step) {
  const first = week.contributionDays.find((day) => day.date.endsWith("-01"));
  if (!first) return "";
  const name = new Date(`${first.date}T00:00:00Z`).toLocaleString("en", { month: "short", timeZone: "UTC" });
  const [x, y] = point(labelRadius, (index + 0.5 + emptyWeeksAtTop / 2) * step).split(" ");
  return `<text x="${x}" y="${y}">${name}</text>`;
}

function drawBeam(outerRadius) {
  const slices = 24;
  const degrees = 3;
  const tail = Array.from({ length: slices }, (_, i) => {
    const to = -i * degrees;
    const opacity = round(0.26 * (1 - i / slices) ** 1.6);
    return `<path d="M${center} ${center}L${point(outerRadius, to - degrees)}A${outerRadius} ${outerRadius} 0 0 1 ${point(outerRadius, to)}Z" opacity="${opacity}"/>`;
  });
  return `<g class="beam">${tail.join("")}<path class="edge" d="M${center} ${center}L${point(outerRadius, 0)}"/></g>`;
}

export function renderRadar(weeks, theme) {
  const { ink, ring, beam, blips } = themes[theme];
  const step = 360 / (weeks.length + emptyWeeksAtTop);
  const outerRadius = ringRadius(6) + ringGap / 2;
  const rings = Array.from({ length: 7 }, (_, weekday) => `<circle cx="${center}" cy="${center}" r="${ringRadius(weekday)}"/>`);
  const strokes = blips.map((color, i) => `.l${i + 1}{stroke:${color};stroke-width:${thickness[i + 1]}}`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-labelledby="title">
<title id="title">A year of GitHub contributions on a radar</title>
<style>
circle,.week path{fill:none}
circle{stroke:${ring}}
${strokes}
text{font:12px -apple-system,"Segoe UI",Helvetica,Arial,sans-serif;fill:${ink};text-anchor:middle;dominant-baseline:central}
.beam{fill:${beam};transform-origin:${center}px ${center}px;animation:turn ${secondsPerTurn}s linear infinite}
.edge{stroke:${beam};stroke-width:1.5}
.week{animation:fade ${secondsPerTurn}s linear infinite}
@keyframes turn{to{transform:rotate(360deg)}}
@keyframes fade{0%,8%{opacity:1}70%,100%{opacity:.75}}
@media (prefers-reduced-motion:reduce){.beam{display:none}.week{animation:none}}
</style>
${rings.join("")}
${weeks.map((week, i) => drawWeek(week, i, step)).join("")}
${weeks.map((week, i) => drawMonth(week, i, step)).join("")}
${drawBeam(outerRadius)}
<circle cx="${center}" cy="${center}" r="3" style="fill:${beam};stroke:none"/>
</svg>
`;
}
