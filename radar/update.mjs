import { mkdir, writeFile } from "node:fs/promises";
import { renderRadar } from "./radar.mjs";

const query = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar { weeks { contributionDays { date weekday contributionLevel } } }
    }
  }
}`;

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { login: process.env.LOGIN } }),
});
const { data, errors } = await response.json();
if (!data?.user) throw new Error(`GitHub did not return the contributions: ${JSON.stringify(errors)}`);

const { weeks } = data.user.contributionsCollection.contributionCalendar;
await mkdir("dist", { recursive: true });
for (const theme of ["light", "dark"]) await writeFile(`dist/radar-${theme}.svg`, renderRadar(weeks, theme));
